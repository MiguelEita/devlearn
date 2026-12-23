import vm from "node:vm";
import { getTicketByCode, type TicketTestCaseResult } from "@/lib/office-tickets";
import { transpilePythonSubsetToJs } from "@/lib/python-subset";

const MAX_CODE_LENGTH = 8000;
const EXECUTION_TIMEOUT_MS = 250;

// Bloqueia padrões perigosos antes e depois da transpilação, antes de entrar na VM isolada
const FORBIDDEN_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bprocess\b/, label: "process" },
  { pattern: /\brequire\b/, label: "require" },
  { pattern: /\bimport\b/, label: "import" },
  { pattern: /\bglobal\b/, label: "global" },
  { pattern: /\bglobalThis\b/, label: "globalThis" },
  { pattern: /\bFunction\b/, label: "Function" },
  { pattern: /\beval\b/, label: "eval" },
  { pattern: /\bconstructor\b/, label: "constructor" },
  { pattern: /\b__proto__\b/, label: "__proto__" },
  { pattern: /\bprototype\b/, label: "prototype" },
  { pattern: /\bReflect\b/, label: "Reflect" },
  { pattern: /\bProxy\b/, label: "Proxy" },
  { pattern: /\bPromise\b/, label: "Promise" },
  { pattern: /\bWebAssembly\b/, label: "WebAssembly" },
  { pattern: /\bArrayBuffer\b/, label: "ArrayBuffer" },
  { pattern: /\bSharedArrayBuffer\b/, label: "SharedArrayBuffer" },
  { pattern: /\bAtomics\b/, label: "Atomics" },
  { pattern: /\bfetch\b/, label: "fetch" },
  { pattern: /\bsetTimeout\b/, label: "setTimeout" },
  { pattern: /\bsetInterval\b/, label: "setInterval" },
  { pattern: /\bBuffer\b/, label: "Buffer" },
  { pattern: /\\u[0-9a-fA-F{]/, label: "unicode-escape" },
];

function validateUserCodeSafety(code: string): string | null {
  if (code.length > MAX_CODE_LENGTH) {
    return `O código excede o limite máximo permitido (${MAX_CODE_LENGTH} caracteres).`;
  }
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(code)) {
      return `Identificador não permitido no sandbox de desafios: ${rule.label}.`;
    }
  }
  return null;
}

function createSandboxedContext(): vm.Context {
  const sandbox = Object.create(null) as Record<string, unknown>;
  return vm.createContext(sandbox, {
    microtaskMode: "afterEvaluate",
    codeGeneration: {
      strings: false,
      wasm: false,
    },
  });
}

interface SandboxOutcome {
  ok: boolean;
  value?: unknown;
  mutatedArgs?: unknown[];
  error?: string;
}

function runInSandbox(
  jsCode: string,
  functionName: string,
  args: unknown[]
): SandboxOutcome {
  const ctx = createSandboxedContext();
  const serializedArgs = JSON.stringify(args);

  try {
    // 1) Executa o código do usuário em Script separado (impede breakout de IIFE/try-catch)
    const userScript = new vm.Script(`"use strict";\n${jsCode}`, {
      filename: "ticket-user.js",
    });
    userScript.runInContext(ctx, { timeout: EXECUTION_TIMEOUT_MS });

    // 2) Executa o harness em Script separado chamando a função isolada
    const harnessScript = new vm.Script(
      `
      "use strict";
      (function() {
        const __safeStringify = JSON.stringify;
        const __safeParse = JSON.parse;
        try {
          if (typeof ${functionName} !== "function") {
            return __safeStringify({ ok: false, error: "Função ${functionName} não encontrada." });
          }
          const __args = __safeParse(${JSON.stringify(serializedArgs)});
          const __out = ${functionName}(...__args);
          return __safeStringify({ ok: true, value: __out, mutatedArgs: __args });
        } catch (err) {
          const msg = err && typeof err === "object" && typeof err.message === "string"
            ? err.message.slice(0, 240)
            : "Erro durante a execução do código.";
          return __safeStringify({ ok: false, error: msg });
        }
      })();
      `,
      { filename: "ticket-harness.js" }
    );

    const raw = harnessScript.runInContext(ctx, { timeout: EXECUTION_TIMEOUT_MS });
    if (typeof raw !== "string") {
      return {
        ok: false,
        error: "Retorno inválido do sandbox (verifique ciclos ou tipo não serializável).",
      };
    }
    return JSON.parse(raw) as SandboxOutcome;
  } catch (err) {
    const msg =
      err instanceof Error && typeof err.message === "string"
        ? err.message.slice(0, 240)
        : "Tempo limite excedido ou erro de sintaxe no código.";
    return { ok: false, error: msg };
  }
}

export function runTicketTestsOnServer(
  ticketCode: string,
  rawCode: string
): {
  allPassed: boolean;
  compileError: string | null;
  results: TicketTestCaseResult[];
} {
  const ticket = getTicketByCode(ticketCode);
  if (!ticket) {
    return { allPassed: false, compileError: "Chamado não encontrado.", results: [] };
  }

  const safetyError = validateUserCodeSafety(rawCode);
  if (safetyError) {
    return { allPassed: false, compileError: safetyError, results: [] };
  }

  let jsCode: string;
  try {
    jsCode =
      ticket.language === "python" ? transpilePythonSubsetToJs(rawCode) : rawCode;
  } catch (err) {
    const msg =
      err instanceof Error ? err.message.slice(0, 200) : "Erro de sintaxe Python.";
    return { allPassed: false, compileError: msg, results: [] };
  }

  // Revalida o JS final após transpilação Python (impede bypass via transpilador)
  if (ticket.language === "python") {
    const postSafetyError = validateUserCodeSafety(jsCode);
    if (postSafetyError) {
      return { allPassed: false, compileError: postSafetyError, results: [] };
    }
  }

  // Checar compilação e existência da função antes dos casos em scripts separados
  try {
    const checkCtx = createSandboxedContext();
    const userCheckScript = new vm.Script(`"use strict";\n${jsCode}`, {
      filename: "ticket-check-user.js",
    });
    userCheckScript.runInContext(checkCtx, { timeout: EXECUTION_TIMEOUT_MS });

    const verifyFnScript = new vm.Script(
      `"use strict"; typeof ${ticket.functionName} === "function" ? "OK" : "MISSING";`,
      { filename: "ticket-check-fn.js" }
    );
    const fnStatus = verifyFnScript.runInContext(checkCtx, {
      timeout: EXECUTION_TIMEOUT_MS,
    });
    if (fnStatus !== "OK") {
      return {
        allPassed: false,
        compileError: `Função ${ticket.functionName} não encontrada.`,
        results: [],
      };
    }
  } catch (err) {
    const msg =
      err instanceof Error && typeof err.message === "string"
        ? err.message.slice(0, 240)
        : "Erro de sintaxe no código.";
    return { allPassed: false, compileError: msg, results: [] };
  }

  const results: TicketTestCaseResult[] = [];
  const execCase = (
    name: string,
    args: unknown[],
    verify: (value: unknown, mutatedArgs: unknown[]) => { ok: boolean; details: string }
  ) => {
    const outcome = runInSandbox(jsCode, ticket.functionName, args);
    if (!outcome.ok) {
      results.push({
        name,
        passed: false,
        details: `Erro na execução isolada: ${outcome.error ?? "Erro desconhecido"}`,
      });
      return;
    }
    const res = verify(outcome.value, outcome.mutatedArgs ?? []);
    results.push({ name, passed: res.ok, details: res.details });
  };

  if (ticketCode === "TK-101") {
    const sample = [
      { id: "1", name: "Teclado Mecânico", category: "hardware", price: 320 },
      { id: "2", name: "Clean Code", category: "livros", price: 95 },
      { id: "3", name: "Mouse Sem Fio", category: "hardware", price: 180 },
    ];
    execCase("Retorna todos quando category === 'all'", [sample, "all"], (out) => {
      const ok = Array.isArray(out) && out.length === 3;
      return { ok, details: ok ? "3 itens retornados." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Filtra apenas itens da categoria 'hardware'", [sample, "hardware"], (out) => {
      const arr = Array.isArray(out) ? (out as Array<{ category?: string }>) : [];
      const ok = arr.length === 2 && arr.every((i) => i.category === "hardware");
      return { ok, details: ok ? "2 itens de hardware retornados." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna lista vazia para categoria sem resultados", [sample, "cursos"], (out) => {
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "Array vazio [] retornado." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-102") {
    execCase("Adiciona ID quando não está na lista", [["p1"], "p2"], (out, mArgs) => {
      const orig = mArgs[0] as string[];
      const arr = Array.isArray(out) ? (out as string[]) : [];
      const ok = arr.length === 2 && arr.includes("p1") && arr.includes("p2") && orig.length === 1;
      return { ok, details: ok ? "Adicionou 'p2' sem mutar original." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Remove ID quando já existe na lista", [["p1", "p2"], "p1"], (out, mArgs) => {
      const orig = mArgs[0] as string[];
      const arr = Array.isArray(out) ? (out as string[]) : [];
      const ok = arr.length === 1 && arr[0] === "p2" && orig.length === 2;
      return { ok, details: ok ? "Removeu 'p1' sem mutar original." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-201") {
    execCase("Aplica 10% com 'dev10'", [200, "  dev10 "], (out) => ({
      ok: out === 180,
      details: out === 180 ? "200 -> 180." : `Esperado 180, recebido ${JSON.stringify(out)}`,
    }));
    execCase("Aplica 25% com 'EMBER25'", [100, "EMBER25"], (out) => ({
      ok: out === 75,
      details: out === 75 ? "100 -> 75." : `Esperado 75, recebido ${JSON.stringify(out)}`,
    }));
    execCase("Aplica R$ 15 off com 'FRETE0'", [50, "FRETE0"], (out) => ({
      ok: out === 35,
      details: out === 35 ? "50 -> 35." : `Esperado 35, recebido ${JSON.stringify(out)}`,
    }));
    execCase("Respeita valor mínimo 0 com 'FRETE0'", [10, "FRETE0"], (out) => ({
      ok: out === 0,
      details: out === 0 ? "10 -> 0." : `Esperado 0, recebido ${JSON.stringify(out)}`,
    }));
    execCase("Ignora cupom inválido", [120, "INVALIDO"], (out) => ({
      ok: out === 120,
      details: out === 120 ? "120 mantido." : `Esperado 120, recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "TK-202") {
    const cart = [
      { id: "a", name: "Café", qty: 1, price: 25 },
      { id: "b", name: "Caneca", qty: 2, price: 40 },
    ];
    execCase("Incrementa quantidade sem mutar", [cart, "b", 1], (out, mArgs) => {
      const orig = mArgs[0] as Array<{ qty: number }>;
      const arr = Array.isArray(out) ? (out as Array<{ id: string; qty: number }>) : [];
      const ok = arr.find((i) => i.id === "b")?.qty === 3 && orig[1].qty === 2;
      return { ok, details: ok ? "Caneca foi para qty 3 sem mutar." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Remove item quando qty <= 0", [cart, "a", -1], (out) => {
      const arr = Array.isArray(out) ? (out as Array<{ id: string }>) : [];
      const ok = arr.length === 1 && arr[0].id === "b";
      return { ok, details: ok ? "Item 'a' removido." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-301") {
    const tickets = [
      { id: "1", title: "Ajustar botão login", priority: "P3" },
      { id: "2", title: "Corrigir login OAuth", priority: "P1" },
      { id: "3", title: "Beta login cache", priority: "P1" },
      { id: "4", title: "Alterar rodapé", priority: "P2" },
    ];
    execCase("Filtra por query e ordena P1 -> P2 -> P3 + A-Z", [tickets, "LOGIN"], (out) => {
      const ids = Array.isArray(out) ? (out as Array<{ id: string }>).map((t) => t.id).join(",") : "";
      return { ok: ids === "3,2,1", details: ids === "3,2,1" ? "Ordem [3,2,1]." : `Recebido [${ids}]` };
    });
    execCase("Retorna todos ordenados sem mutar", [tickets, ""], (out, mArgs) => {
      const orig = mArgs[0] as Array<{ id: string }>;
      const ids = Array.isArray(out) ? (out as Array<{ id: string }>).map((t) => t.id).join(",") : "";
      const ok = ids === "3,2,4,1" && orig[0].id === "1";
      return { ok, details: ok ? "Ordem [3,2,4,1] sem mutar." : `Recebido [${ids}]` };
    });
  } else if (ticketCode === "TK-302") {
    execCase("Rejeita senha fraca ('abc')", ["abc"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok = res?.valid === false && res?.score === 0 && res?.missing?.length === 4;
      return { ok, details: ok ? "Score 0 e 4 regras faltantes." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Calcula score parcial ('DevLearn9')", ["DevLearn9"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok = res?.valid === false && res?.score === 3 && res?.missing?.length === 1 && res?.missing[0] === "symbol";
      return { ok, details: ok ? "Score 3, faltando apenas 'symbol'." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Aprova senha forte ('DevLearn#9')", ["DevLearn#9"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok = res?.valid === true && res?.score === 4 && res?.missing?.length === 0;
      return { ok, details: ok ? "Senha forte aprovada (4/4)." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-101") {
    execCase("Aprova média >= 7", [[8, 7, 9]], (out) => ({
      ok: out === "APROVADO",
      details: out === "APROVADO" ? "APROVADO." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Recuperação para média entre 5 e 6.9", [[6, 5, 6]], (out) => ({
      ok: out === "RECUPERACAO",
      details: out === "RECUPERACAO" ? "RECUPERACAO." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Reprova média < 5", [[4, 3]], (out) => ({
      ok: out === "REPROVADO",
      details: out === "REPROVADO" ? "REPROVADO." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Reprova lista vazia", [[]], (out) => ({
      ok: out === "REPROVADO",
      details: out === "REPROVADO" ? "REPROVADO." : `Recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "LG-102") {
    execCase("Soma pares de [1, 2, 3, 4, 6]", [[1, 2, 3, 4, 6]], (out) => ({
      ok: out === 12,
      details: out === 12 ? "12." : `Esperado 12, recebido ${JSON.stringify(out)}`,
    }));
    execCase("Retorna 0 para apenas ímpares", [[1, 3, 5]], (out) => ({
      ok: out === 0,
      details: out === 0 ? "0." : `Esperado 0, recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "LG-201") {
    execCase("Decompõe R$ 185", [185], (out) => {
      const r = out as Record<string, number>;
      const ok = r?.[100] === 1 && r?.[50] === 1 && r?.[20] === 1 && r?.[10] === 1 && r?.[5] === 1 && Object.keys(r || {}).length === 5;
      return { ok, details: ok ? "{100:1, 50:1, 20:1, 10:1, 5:1}." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Decompõe R$ 40", [40], (out) => {
      const r = out as Record<string, number>;
      const ok = r?.[20] === 2 && Object.keys(r || {}).length === 1;
      return { ok, details: ok ? "{20:2}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-202") {
    execCase("Reconhece 'Ame a ema'", ["Ame a ema"], (out) => ({
      ok: out === true,
      details: out === true ? "true." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Rejeita 'DevLearn'", ["DevLearn"], (out) => ({
      ok: out === false,
      details: out === false ? "false." : `Recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "LG-301") {
    execCase("Encontra duplicados ordenados", [[4, 2, 7, 2, 4, 4, 1]], (out) => {
      const ok = JSON.stringify(out) === JSON.stringify([2, 4]);
      return { ok, details: ok ? "[2, 4]." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Lista sem duplicados retorna []", [[1, 2, 3]], (out) => {
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "[]." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-302") {
    execCase("Aceita '({[a+b]})'", ["({[a+b]})"], (out) => ({
      ok: out === true,
      details: out === true ? "true." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Rejeita '([)]'", ["([)]"], (out) => ({
      ok: out === false,
      details: out === false ? "false." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Rejeita '(('", ["(("], (out) => ({
      ok: out === false,
      details: out === false ? "false." : `Recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "PY-101") {
    execCase("Formata '  Ana Maria Silva  '", ["  Ana Maria Silva  "], (out) => ({
      ok: out === "ana.silva@devlearn.com",
      details: out === "ana.silva@devlearn.com" ? "ana.silva@devlearn.com." : `Recebido ${JSON.stringify(out)}`,
    }));
    execCase("Formata nome único ('Miguel')", ["Miguel"], (out) => ({
      ok: out === "miguel@devlearn.com",
      details: out === "miguel@devlearn.com" ? "miguel@devlearn.com." : `Recebido ${JSON.stringify(out)}`,
    }));
  } else if (ticketCode === "PY-102") {
    execCase("Filtra >= 30", [[22, 30, 35, 28, 41], 30], (out) => {
      const ok = JSON.stringify(out) === JSON.stringify([30, 35, 41]);
      return { ok, details: ok ? "[30, 35, 41]." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna [] sem alertas", [[18, 20], 25], (out) => {
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "[]." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-201") {
    execCase("Agrupa vendas por categoria", [[
      { categoria: "tech", valor: 100 },
      { categoria: "livros", valor: 45 },
      { categoria: "tech", valor: 50 },
    ]], (out) => {
      const r = out as Record<string, number>;
      const ok = r?.tech === 150 && r?.livros === 45 && Object.keys(r || {}).length === 2;
      return { ok, details: ok ? "{'tech': 150, 'livros': 45}." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna {} para lista vazia", [[]], (out) => {
      const r = out as Record<string, number>;
      const ok = Boolean(r && typeof r === "object" && Object.keys(r).length === 0);
      return { ok, details: ok ? "{}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-202") {
    execCase("Calcula estatísticas de [120, 80, 100]", [[120, 80, 100]], (out) => {
      const r = out as { media?: number; maximo?: number; minimo?: number };
      const ok = r?.media === 100 && r?.maximo === 120 && r?.minimo === 80;
      return { ok, details: ok ? "media 100, max 120, min 80." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Arredonda média para 1 casa", [[10, 10, 11]], (out) => {
      const r = out as { media?: number; maximo?: number; minimo?: number };
      const ok = r?.media === 10.3 && r?.maximo === 11 && r?.minimo === 10;
      return { ok, details: ok ? "media 10.3." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Trata lista vazia", [[]], (out) => {
      const r = out as { media?: number; maximo?: number; minimo?: number };
      const ok = r?.media === 0 && r?.maximo === 0 && r?.minimo === 0;
      return { ok, details: ok ? "zeros." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-301") {
    execCase("Conta palavras em logs", ["  Erro   timeout ERRO api  "], (out) => {
      const r = out as Record<string, number>;
      const ok = r?.erro === 2 && r?.timeout === 1 && r?.api === 1 && Object.keys(r || {}).length === 3;
      return { ok, details: ok ? "{'erro': 2, 'timeout': 1, 'api': 1}." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna {} para vazio", ["   "], (out) => {
      const r = out as Record<string, number>;
      const ok = Boolean(r && typeof r === "object" && Object.keys(r).length === 0);
      return { ok, details: ok ? "{}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-302") {
    execCase("Higieniza, deduplica e ordena e-mails", [["  Bia@Dev.com ", "invalido", "ana@dev.com", "bia@dev.com", "@"]], (out) => {
      const ok = JSON.stringify(out) === JSON.stringify(["ana@dev.com", "bia@dev.com"]);
      return { ok, details: ok ? "['ana@dev.com', 'bia@dev.com']." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "WEB-101") {
    execCase("Junta classes válidas ignorando falsy", [[" btn ", null, false, "", "btn-primary", undefined]], (out) => {
      const ok = out === "btn btn-primary";
      return { ok, details: ok ? "'btn btn-primary'." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna '' quando todas são inválidas", [[null, false, "   "]], (out) => {
      const ok = out === "";
      return { ok, details: ok ? "string vazia." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "WEB-201") {
    execCase("border-box mantém largura 200", [200, 16, 2, "border-box"], (out) => {
      const ok = out === 200;
      return { ok, details: ok ? "200px." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("content-box soma padding*2 e border*2 (200 + 32 + 4 = 236)", [200, 16, 2, "content-box"], (out) => {
      const ok = out === 236;
      return { ok, details: ok ? "236px." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "WEB-301") {
    execCase("Mobile (375px) => 1 coluna", [375], (out) => ({ ok: out === 1, details: `Retornou ${out}` }));
    execCase("Tablet (768px) => 2 colunas", [768], (out) => ({ ok: out === 2, details: `Retornou ${out}` }));
    execCase("Notebook (1100px) => 3 colunas", [1100], (out) => ({ ok: out === 3, details: `Retornou ${out}` }));
    execCase("Desktop (1440px) => 4 colunas", [1440], (out) => ({ ok: out === 4, details: `Retornou ${out}` }));
  } else if (ticketCode === "GIT-101") {
    execCase("Aceita 'feat: adiciona login'", ["feat: adiciona login"], (out) => ({ ok: out === true, details: `Retornou ${out}` }));
    execCase("Rejeita 'ajustes finais'", ["ajustes finais"], (out) => ({ ok: out === false, details: `Retornou ${out}` }));
    execCase("Rejeita 'fix: ab' (muito curto)", ["fix: ab"], (out) => ({ ok: out === false, details: `Retornou ${out}` }));
  } else if (ticketCode === "GIT-201") {
    execCase("Gera 'feat/add-login-page'", ["feat", "  Add Login Page!! "], (out) => {
      const ok = out === "feat/add-login-page";
      return { ok, details: ok ? "'feat/add-login-page'." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Gera 'fix/navbar-mobile'", ["FIX", "Navbar   Mobile"], (out) => {
      const ok = out === "fix/navbar-mobile";
      return { ok, details: ok ? "'fix/navbar-mobile'." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "GIT-301") {
    execCase("Detecta conflito com <<<<<<< HEAD", ["const a = 1;\n<<<<<<< HEAD\nconst b = 2;\n=======\nconst b = 3;\n>>>>>>> main"], (out) => ({ ok: out === true, details: `Retornou ${out}` }));
    execCase("Retorna false para código limpo com ===", ["if (a === b) return true;"], (out) => ({ ok: out === false, details: `Retornou ${out}` }));
  } else if (ticketCode === "SQL-101") {
    const rows = [
      { username: "ana", xp: 120, isBanned: false },
      { username: "bot", xp: 999, isBanned: true },
      { username: "leo", xp: 300, isBanned: false },
      { username: "bia", xp: 200, isBanned: false },
    ];
    execCase("Filtra ativos, ordena DESC e aplica LIMIT 2", [rows, 2], (out) => {
      const ok = JSON.stringify(out) === JSON.stringify(["leo", "bia"]);
      return { ok, details: ok ? "['leo', 'bia']." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "SQL-201") {
    const sales = [
      { category: "tech", amount: 600 },
      { category: "livros", amount: 80 },
      { category: "tech", amount: 450 },
    ];
    execCase("Agrupa e filtra HAVING >= 500", [sales, 500], (out) => {
      const r = out as Record<string, number>;
      const ok = r?.tech === 1050 && Object.keys(r || {}).length === 1;
      return { ok, details: ok ? "{ tech: 1050 }." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "SQL-301") {
    const users = [
      { id: "u1", username: "miguel" },
      { id: "u2", username: "vitor" },
    ];
    const orders = [
      { id: "o1", userId: "u1" },
      { id: "o2", userId: "u1" },
    ];
    execCase("LEFT JOIN mantém usuários com 0 pedidos", [users, orders], (out) => {
      const expected = [
        { username: "miguel", orderCount: 2 },
        { username: "vitor", orderCount: 0 },
      ];
      const ok = JSON.stringify(out) === JSON.stringify(expected);
      return { ok, details: ok ? "miguel: 2, vitor: 0." : `Recebido ${JSON.stringify(out)}` };
    });
  }

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    compileError: null,
    results,
  };
}
