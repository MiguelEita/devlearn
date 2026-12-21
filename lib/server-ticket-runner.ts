import vm from "node:vm";
import { getTicketByCode, type TicketTestCaseResult } from "@/lib/office-tickets";

const MAX_CODE_LENGTH = 8000;
const EXECUTION_TIMEOUT_MS = 250;

// Bloqueia padrões perigosos antes mesmo de entrar na VM isolada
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
  { pattern: /\bfetch\b/, label: "fetch" },
  { pattern: /\bsetTimeout\b/, label: "setTimeout" },
  { pattern: /\bsetInterval\b/, label: "setInterval" },
  { pattern: /\bBuffer\b/, label: "Buffer" },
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
  code: string,
  functionName: string,
  args: unknown[]
): SandboxOutcome {
  const ctx = createSandboxedContext();
  const serializedArgs = JSON.stringify(args);

  // Captura referências originais de JSON ANTES do código do usuário executar
  // e converte erros em strings dentro da própria VM (sem tocar em objetos da VM no host)
  const scriptSource = `
    "use strict";
    const __safeStringify = JSON.stringify;
    const __safeParse = JSON.parse;
    const __safeErrorMsg = function(e) {
      try {
        if (e && typeof e === "object" && typeof e.message === "string") {
          return e.message.slice(0, 240);
        }
        if (typeof e === "string") return e.slice(0, 240);
      } catch (_) {}
      return "Erro durante a execução do código.";
    };

    (function() {
      try {
        ${code}
        if (typeof ${functionName} !== "function") {
          return __safeStringify({ ok: false, error: "Função ${functionName} não encontrada." });
        }
        const __args = __safeParse(${JSON.stringify(serializedArgs)});
        const __out = ${functionName}(...__args);
        return __safeStringify({ ok: true, value: __out, mutatedArgs: __args });
      } catch (err) {
        return __safeStringify({ ok: false, error: __safeErrorMsg(err) });
      }
    })();
  `;

  try {
    const script = new vm.Script(scriptSource, { filename: "ticket-submission.js" });
    const raw = script.runInContext(ctx, { timeout: EXECUTION_TIMEOUT_MS });
    if (typeof raw !== "string") {
      return { ok: false, error: "Retorno inválido do sandbox (verifique ciclos ou tipo não serializável)." };
    }
    return JSON.parse(raw) as SandboxOutcome;
  } catch (err) {
    // Nunca chama String(err) em objetos vindos de dentro da VM (evita bypass de timeout via toString)
    const msg =
      err instanceof Error && typeof err.message === "string"
        ? err.message.slice(0, 240)
        : "Tempo limite excedido ou erro de sintaxe no código.";
    return { ok: false, error: msg };
  }
}

export function runTicketTestsOnServer(
  ticketCode: string,
  code: string
): {
  allPassed: boolean;
  compileError: string | null;
  results: TicketTestCaseResult[];
} {
  const ticket = getTicketByCode(ticketCode);
  if (!ticket) {
    return { allPassed: false, compileError: "Chamado não encontrado.", results: [] };
  }

  const safetyError = validateUserCodeSafety(code);
  if (safetyError) {
    return { allPassed: false, compileError: safetyError, results: [] };
  }

  // Checar compilação e existência da função antes dos casos
  try {
    const checkCtx = createSandboxedContext();
    const checkScript = new vm.Script(
      `
      "use strict";
      const __safeStringify = JSON.stringify;
      (function() {
        try {
          ${code}
          if (typeof ${ticket.functionName} !== "function") {
            return __safeStringify({ ok: false, error: "Função ${ticket.functionName} não encontrada." });
          }
          return __safeStringify({ ok: true });
        } catch (err) {
          const msg = err && typeof err === "object" && typeof err.message === "string"
            ? err.message.slice(0, 240)
            : "Erro ao carregar a função.";
          return __safeStringify({ ok: false, error: msg });
        }
      })();
      `,
      { filename: "ticket-check.js" }
    );
    const rawCheck = checkScript.runInContext(checkCtx, { timeout: EXECUTION_TIMEOUT_MS });
    if (typeof rawCheck === "string") {
      const parsed = JSON.parse(rawCheck) as { ok?: boolean; error?: string };
      if (!parsed.ok) {
        return {
          allPassed: false,
          compileError: parsed.error || "Erro ao validar a função.",
          results: [],
        };
      }
    }
  } catch (err) {
    const msg =
      err instanceof Error && typeof err.message === "string"
        ? err.message.slice(0, 240)
        : "Erro de sintaxe no código.";
    return {
      allPassed: false,
      compileError: msg,
      results: [],
    };
  }

  const results: TicketTestCaseResult[] = [];

  const execCase = (
    name: string,
    args: unknown[],
    verify: (value: unknown, mutatedArgs: unknown[]) => { ok: boolean; details: string }
  ) => {
    const outcome = runInSandbox(code, ticket.functionName, args);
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
      return { ok, details: ok ? "3 itens retornados." : `Esperado 3 itens, recebido ${JSON.stringify(out)}` };
    });
    execCase("Filtra apenas itens da categoria 'hardware'", [sample, "hardware"], (out) => {
      const arr = Array.isArray(out) ? (out as Array<{ category?: string }>) : [];
      const ok = arr.length === 2 && arr.every((i) => i.category === "hardware");
      return { ok, details: ok ? "2 itens de hardware retornados." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Retorna lista vazia para categoria sem resultados", [sample, "cursos"], (out) => {
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "Array vazio [] retornado." : `Esperado [], recebido ${JSON.stringify(out)}` };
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
    execCase("Aplica 10% com 'dev10' (case-insensitive + espaços)", [200, "  dev10 "], (out) => {
      const ok = out === 180;
      return { ok, details: ok ? "200 -> 180." : `Esperado 180, recebido ${JSON.stringify(out)}` };
    });
    execCase("Aplica 25% com 'EMBER25'", [100, "EMBER25"], (out) => {
      const ok = out === 75;
      return { ok, details: ok ? "100 -> 75." : `Esperado 75, recebido ${JSON.stringify(out)}` };
    });
    execCase("Aplica R$ 15 off com 'FRETE0'", [50, "FRETE0"], (out) => {
      const ok = out === 35;
      return { ok, details: ok ? "50 -> 35." : `Esperado 35, recebido ${JSON.stringify(out)}` };
    });
    execCase("Respeita valor mínimo 0 com 'FRETE0'", [10, "FRETE0"], (out) => {
      const ok = out === 0;
      return { ok, details: ok ? "10 -> 0." : `Esperado 0, recebido ${JSON.stringify(out)}` };
    });
    execCase("Ignora cupom inválido mantendo total", [120, "INVALIDO"], (out) => {
      const ok = out === 120;
      return { ok, details: ok ? "120 mantido." : `Esperado 120, recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-202") {
    const cart = [
      { id: "a", name: "Café", qty: 1, price: 25 },
      { id: "b", name: "Caneca", qty: 2, price: 40 },
    ];
    execCase("Incrementa quantidade corretamente sem mutar", [cart, "b", 1], (out, mArgs) => {
      const orig = mArgs[0] as Array<{ qty: number }>;
      const arr = Array.isArray(out) ? (out as Array<{ id: string; qty: number }>) : [];
      const bItem = arr.find((i) => i.id === "b");
      const ok = bItem?.qty === 3 && orig[1].qty === 2;
      return { ok, details: ok ? "Caneca foi para qty 3 sem mutar original." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Remove item quando qty chega a 0 ou negativa", [cart, "a", -1], (out) => {
      const arr = Array.isArray(out) ? (out as Array<{ id: string }>) : [];
      const ok = arr.length === 1 && arr[0].id === "b";
      return { ok, details: ok ? "Item 'a' removido ao zerar." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-301") {
    const tickets = [
      { id: "1", title: "Ajustar botão login", priority: "P3" },
      { id: "2", title: "Corrigir login OAuth", priority: "P1" },
      { id: "3", title: "Beta login cache", priority: "P1" },
      { id: "4", title: "Alterar rodapé", priority: "P2" },
    ];
    execCase("Filtra por query e ordena P1 -> P2 -> P3 + A-Z", [tickets, "LOGIN"], (out) => {
      const ids = Array.isArray(out) ? (out as Array<{ id: string }>).map((t) => t.id) : [];
      const ok = ids.join(",") === "3,2,1";
      return { ok, details: ok ? "Ordem correta [3,2,1]." : `Esperado [3,2,1], recebido [${ids.join(",")}]` };
    });
    execCase("Retorna todos ordenados quando query é vazia sem mutar", [tickets, ""], (out, mArgs) => {
      const orig = mArgs[0] as Array<{ id: string }>;
      const ids = Array.isArray(out) ? (out as Array<{ id: string }>).map((t) => t.id) : [];
      const ok = ids.join(",") === "3,2,4,1" && orig[0].id === "1";
      return { ok, details: ok ? "Todos ordenados sem mutar original." : `Recebido [${ids.join(",")}]` };
    });
  } else if (ticketCode === "TK-302") {
    execCase("Rejeita senha fraca ('abc')", ["abc"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok = res?.valid === false && res?.score === 0 && Array.isArray(res?.missing) && res.missing.length === 4;
      return { ok, details: ok ? "Score 0 e 4 regras faltantes." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Calcula score parcial ('DevLearn9')", ["DevLearn9"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok =
        res?.valid === false &&
        res?.score === 3 &&
        Array.isArray(res?.missing) &&
        res.missing.length === 1 &&
        res.missing[0] === "symbol";
      return { ok, details: ok ? "Score 3, faltando apenas 'symbol'." : `Recebido ${JSON.stringify(out)}` };
    });
    execCase("Aprova senha forte ('DevLearn#9')", ["DevLearn#9"], (out) => {
      const res = out as { valid?: boolean; score?: number; missing?: string[] };
      const ok = res?.valid === true && res?.score === 4 && Array.isArray(res?.missing) && res.missing.length === 0;
      return { ok, details: ok ? "Senha forte aprovada (4/4)." : `Recebido ${JSON.stringify(out)}` };
    });
  }

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    compileError: null,
    results,
  };
}
