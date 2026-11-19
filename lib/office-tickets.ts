export type TicketDifficulty = "JUNIOR" | "PLENO" | "SENIOR";

export type NpcSpriteId = "carla" | "leo" | "marcos" | "bia" | "helena";

export interface TicketTestCaseResult {
  name: string;
  passed: boolean;
  details: string;
}

export interface OfficeTicket {
  code: string;
  title: string;
  priority: "P3" | "P2" | "P1";
  difficulty: TicketDifficulty;
  xpReward: number;
  department: string;
  fileName: string;
  functionName: string;
  npc: {
    id: NpcSpriteId;
    name: string;
    role: string;
    speech: string;
    successSpeech: string;
    failSpeech: string;
  };
  briefing: string;
  acceptanceCriteria: string[];
  hint: string;
  starterCode: string;
  solutionPreviewNote: string;
}

export const OFFICE_TICKETS: OfficeTicket[] = [
  {
    code: "TK-101",
    title: "Adicionar filtro por categoria no catálogo",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "E-commerce",
    fileName: "src/features/catalog/filterByCategory.js",
    functionName: "filterByCategory",
    npc: {
      id: "carla",
      name: "Carla",
      role: "Product Manager",
      speech:
        "E aí, dev! O cliente pediu urgente: precisa adicionar um filtro por categoria no catálogo de produtos. Se a categoria for 'all', devolve tudo!",
      successSpeech:
        "Perfeito! O filtro ficou lisinho em produção. O time de produto agradece!",
      failSpeech:
        "Opa! O filtro quebrou no ambiente de produção! Dá uma revisada nos testes antes do deploy.",
    },
    briefing:
      "Implemente a função filterByCategory(products, category) que recebe uma lista de produtos ({ id, name, category, price }) e uma string category. Retorne todos os produtos quando category for 'all' (ou vazio), caso contrário retorne apenas os itens cuja propriedade category seja igual ao parâmetro.",
    acceptanceCriteria: [
      "Retornar todos os produtos quando category === 'all' ou string vazia",
      "Filtrar corretamente por categoria exata (ex: 'hardware', 'livros')",
      "Não mutar o array original de produtos",
    ],
    hint: "Use `if (!category || category === 'all') return products;` e depois `products.filter((item) => item.category === category)`.",
    starterCode: `function filterByCategory(products, category) {
  // TODO: Se category for 'all' ou vazio, retorne todos os produtos.
  // Caso contrário, retorne apenas os produtos daquela categoria.
  return products;
}`,
    solutionPreviewNote: "Clique nos botões de categoria no preview para testar seu filtro ao vivo!",
  },
  {
    code: "TK-102",
    title: "Implementar botão de Favoritar (Toggle)",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "Design & UI",
    fileName: "src/features/favorites/toggleFavorite.js",
    functionName: "toggleFavorite",
    npc: {
      id: "leo",
      name: "Léo",
      role: "UI Designer",
      speech:
        "Fala dev! Subi o novo botão de coração nos cards. Faz a função toggleFavorite(favorites, id) adicionar o ID se não estiver na lista, ou remover se já estiver!",
      successSpeech:
        "Ficou show demais! O botão de favoritar tá respondendo instantaneamente!",
      failSpeech:
        "Eita, o botão de favoritar duplicou ou não removeu o ID em produção! Checa os casos de teste.",
    },
    briefing:
      "Implemente toggleFavorite(favorites, id) recebendo um array de IDs (strings) e um id. Se o id já existir em favorites, retorne um NOVO array sem esse id. Caso contrário, retorne um NOVO array contendo todos os itens anteriores + o novo id.",
    acceptanceCriteria: [
      "Adicionar o id quando ele não estiver em favorites",
      "Remover o id quando ele já estiver em favorites",
      "Retornar sempre um novo array (sem mutar o array recebido)",
    ],
    hint: "Cheque `favorites.includes(id)`: se true, retorne `favorites.filter((item) => item !== id)`; senão, retorne `[...favorites, id]`.",
    starterCode: `function toggleFavorite(favorites, id) {
  // TODO: Se o id já existe em favorites, remova-o.
  // Se não existir, adicione-o em um novo array.
  return favorites;
}`,
    solutionPreviewNote: "Clique nos corações do preview ao lado para testar o toggle ao vivo!",
  },
  {
    code: "TK-201",
    title: "Motor de cupons de desconto no Checkout",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "Pagamentos",
    fileName: "src/features/checkout/applyCoupon.js",
    functionName: "applyCoupon",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "Campanha nova no ar! Implementa applyCoupon(total, code) aceitando DEV10 (10% off), EMBER25 (25% off) e FRETE0 (R$ 15 de desconto, nunca menor que 0).",
      successSpeech:
        "Deploy limpo! Checkout aplicando os cupons certinho e com arredondamento seguro.",
      failSpeech:
        "Opa! O checkout deu valor errado em produção! Confere maiúsculas/minúsculas e o piso de R$ 0.",
    },
    briefing:
      "Implemente applyCoupon(total, code) que recebe o valor numérico total e o código do cupom. Normalize o código (trim + toUpperCase): 'DEV10' aplica 10% de desconto, 'EMBER25' aplica 25% de desconto, 'FRETE0' subtrai 15 reais (mínimo 0). Qualquer outro código retorna total inalterado. Retorne o resultado arredondado para 2 casas decimais (`Number(val.toFixed(2))`).",
    acceptanceCriteria: [
      "Aceitar códigos com espaços ou letras minúsculas (ex: ' dev10 ')",
      "'DEV10' → 10% de desconto; 'EMBER25' → 25% de desconto",
      "'FRETE0' → subtrai 15, sem nunca retornar valor negativo (Math.max(0, ...))",
      "Cupom inválido retorna o total original sem erro",
    ],
    hint: "Faça `const normalized = String(code || '').trim().toUpperCase();`, calcule o novo valor com if/switch e retorne `Number(Math.max(0, result).toFixed(2))`.",
    starterCode: `function applyCoupon(total, code) {
  // TODO: Normalize o cupom (trim + toUpperCase)
  // DEV10 -> 10% off | EMBER25 -> 25% off | FRETE0 -> -15 (mínimo 0)
  return total;
}`,
    solutionPreviewNote: "Digite DEV10, EMBER25 ou FRETE0 no checkout ao vivo para validar!",
  },
  {
    code: "TK-202",
    title: "Corrigir bug de quantidade negativa no Carrinho",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "Qualidade (QA)",
    fileName: "src/features/cart/updateCartQty.js",
    functionName: "updateCartQty",
    npc: {
      id: "bia",
      name: "Bia",
      role: "QA Lead",
      speech:
        "Achei um bug crítico em homologação! Clicar em '-' no carrinho deixa a quantidade negativa. Corrige updateCartQty(items, id, delta) removendo o item se qty <= 0!",
      successSpeech:
        "Bug encerrado e verificado em QA! Nenhum carrinho negativo vai passar agora.",
      failSpeech:
        "Ainda passou item com quantidade negativa ou mutou o array original! Confere os testes.",
    },
    briefing:
      "Implemente updateCartQty(items, id, delta) onde cada item tem { id, name, qty, price }. Some delta à propriedade qty do item com o id informado. Se a nova qty for <= 0, o item deve ser removido do carrinho. Retorne um novo array sem mutar os objetos originais.",
    acceptanceCriteria: [
      "Incrementar ou decrementar qty do item correspondente ao id",
      "Remover automaticamente o item quando qty ficar <= 0",
      "Manter os demais itens intactos e sem mutação dos objetos originais",
    ],
    hint: "Use `items.map(item => item.id === id ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0)`.",
    starterCode: `function updateCartQty(items, id, delta) {
  // TODO: Atualize a qty do item com o id informado somando delta.
  // Se a nova quantidade for <= 0, remova o item da lista.
  return items;
}`,
    solutionPreviewNote: "Clique em '+' e '-' no carrinho ao vivo para ver o item sumir ao zerar!",
  },
  {
    code: "TK-301",
    title: "Busca + ordenação por prioridade no Board P1",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Plataforma Interna",
    fileName: "src/features/board/searchAndSortTickets.js",
    functionName: "searchAndSortTickets",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "Chamado P1 urgente! Precisamos de searchAndSortTickets(tickets, query) filtrando pelo título (case-insensitive) e ordenando P1 → P2 → P3, desempatando por título A-Z!",
      successSpeech:
        "Código de Sênior! O board de incidentes ficou rápido e perfeitamente ordenado.",
      failSpeech:
        "O ordenamento de prioridade P1/P2/P3 ou o desempate A-Z falhou em produção!",
    },
    briefing:
      "Implemente searchAndSortTickets(tickets, query) onde cada ticket possui { id, title, priority } ('P1' | 'P2' | 'P3'). Filtre os tickets cujo title contenha query (ignorando maiúsculas/minúsculas e espaços extras). Em seguida, ordene os resultados por prioridade (P1 primeiro, depois P2, depois P3) e, em caso de mesma prioridade, por ordem alfabética de title (localeCompare).",
    acceptanceCriteria: [
      "Filtrar pelo título de forma case-insensitive (com query vazia retorna todos)",
      "Ordenar P1 antes de P2 e P2 antes de P3",
      "Desempatar tickets da mesma prioridade por título A → Z",
      "Não mutar o array original de tickets",
    ],
    hint: "Crie um mapa `{ P1: 1, P2: 2, P3: 3 }`, filtre com `.filter(...)` e ordene com `.sort((a, b) => rank[a.priority] - rank[b.priority] || a.title.localeCompare(b.title))`.",
    starterCode: `function searchAndSortTickets(tickets, query) {
  // TODO: Filtre pelo title (case-insensitive) e ordene:
  // 1) priority: P1 -> P2 -> P3
  // 2) desempate alfabético por title
  return tickets;
}`,
    solutionPreviewNote: "Digite na busca do mini-board ao vivo para ver a prioridade P1 subir ao topo!",
  },
  {
    code: "TK-302",
    title: "Validador de senha forte + Score de Segurança",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Segurança",
    fileName: "src/features/auth/evaluatePassword.js",
    functionName: "evaluatePassword",
    npc: {
      id: "helena",
      name: "Helena",
      role: "CTO",
      speech:
        "Auditoria de segurança hoje! Precisamos de evaluatePassword(pwd) checando 4 regras: 8+ caracteres, maiúscula, número e símbolo (!@#$%^&*). Retorne { valid, score, missing }.",
      successSpeech:
        "Excelente entrega! Passamos na auditoria de segurança com nota máxima.",
      failSpeech:
        "A auditoria rejeitou o validador! Verifique o objeto { valid, score, missing } para senhas fracas e fortes.",
    },
    briefing:
      "Implemente evaluatePassword(password) retornando { valid: boolean, score: number, missing: string[] }. Valide 4 regras na string password: (1) comprimento >= 8 -> se falhar adicione 'length' em missing; (2) conter letra maiúscula /[A-Z]/ -> 'uppercase'; (3) conter número /[0-9]/ -> 'number'; (4) conter símbolo /[!@#$%^&*]/ -> 'symbol'. O score é 4 - missing.length e valid é true apenas quando score === 4.",
    acceptanceCriteria: [
      "Checar todas as 4 regras: 'length', 'uppercase', 'number', 'symbol'",
      "Retornar score de 0 a 4 igual ao número de regras atendidas",
      "Retornar valid: true somente quando todas as 4 regras passarem",
      "Retornar missing contendo as chaves das regras que faltam",
    ],
    hint: "Crie `const missing = [];`, cheque cada regra com `if (...) missing.push(...)`, então calcule `const score = 4 - missing.length;` e retorne `{ valid: score === 4, score, missing }`.",
    starterCode: `function evaluatePassword(password) {
  const pwd = String(password || "");
  // TODO: Valide length (>=8), uppercase ([A-Z]), number ([0-9]), symbol ([!@#$%^&*])
  // Retorne { valid, score, missing }
  return { valid: false, score: 0, missing: ["length", "uppercase", "number", "symbol"] };
}`,
    solutionPreviewNote: "Digite senhas no medidor de segurança ao vivo para ver seu score reagir!",
  },
];

export function getTicketByCode(code: string): OfficeTicket | undefined {
  return OFFICE_TICKETS.find((t) => t.code === code);
}

export function getCareerRank(completedTicketsCount: number): {
  role: string;
  nextRole: string | null;
  neededForNext: number;
} {
  if (completedTicketsCount >= 6) {
    return { role: "Staff Engineer / Tech Lead", nextRole: null, neededForNext: 0 };
  }
  if (completedTicketsCount >= 4) {
    return {
      role: "Dev Sênior",
      nextRole: "Staff Engineer",
      neededForNext: 6 - completedTicketsCount,
    };
  }
  if (completedTicketsCount >= 2) {
    return {
      role: "Dev Pleno",
      nextRole: "Dev Sênior",
      neededForNext: 4 - completedTicketsCount,
    };
  }
  if (completedTicketsCount >= 1) {
    return {
      role: "Dev Júnior",
      nextRole: "Dev Pleno",
      neededForNext: 2 - completedTicketsCount,
    };
  }
  return {
    role: "Estagiário(a)",
    nextRole: "Dev Júnior",
    neededForNext: 1,
  };
}

export function compileUserFunction(
  code: string,
  functionName: string
): { fn: ((...args: unknown[]) => unknown) | null; error: string | null } {
  try {
    const factory = new Function(
      `"use strict";\n${code}\nreturn typeof ${functionName} === "function" ? ${functionName} : null;`
    );
    const fn = factory() as ((...args: unknown[]) => unknown) | null;
    if (!fn) {
      return {
        fn: null,
        error: `Função \`${functionName}\` não encontrada. Mantenha a assinatura \`function ${functionName}(...)\`.`,
      };
    }
    return { fn, error: null };
  } catch (err) {
    return {
      fn: null,
      error: err instanceof Error ? err.message : "Erro de sintaxe no código.",
    };
  }
}

export function runTicketTests(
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

  const { fn, error } = compileUserFunction(code, ticket.functionName);
  if (error || !fn) {
    return { allPassed: false, compileError: error, results: [] };
  }

  const results: TicketTestCaseResult[] = [];
  const runCase = (name: string, assertion: () => { ok: boolean; details: string }) => {
    try {
      const res = assertion();
      results.push({ name, passed: res.ok, details: res.details });
    } catch (err) {
      results.push({
        name,
        passed: false,
        details: `Exceção em tempo de execução: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  if (ticketCode === "TK-101") {
    const sample = [
      { id: "1", name: "Teclado Mecânico", category: "hardware", price: 320 },
      { id: "2", name: "Clean Code", category: "livros", price: 95 },
      { id: "3", name: "Mouse Sem Fio", category: "hardware", price: 180 },
    ];
    runCase("Retorna todos quando category === 'all'", () => {
      const out = fn(sample, "all") as Array<{ id: string }>;
      const ok = Array.isArray(out) && out.length === 3;
      return { ok, details: ok ? "3 itens retornados." : `Esperado 3 itens, recebido ${JSON.stringify(out)}` };
    });
    runCase("Filtra apenas itens da categoria 'hardware'", () => {
      const out = fn(sample, "hardware") as Array<{ id: string; category: string }>;
      const ok =
        Array.isArray(out) &&
        out.length === 2 &&
        out.every((item) => item.category === "hardware");
      return { ok, details: ok ? "2 itens de hardware retornados." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna lista vazia para categoria sem resultados", () => {
      const out = fn(sample, "cursos") as unknown[];
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "Array vazio [] retornado." : `Esperado [], recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-102") {
    runCase("Adiciona ID quando não está na lista", () => {
      const orig = ["p1"];
      const out = fn(orig, "p2") as string[];
      const ok =
        Array.isArray(out) &&
        out.length === 2 &&
        out.includes("p1") &&
        out.includes("p2") &&
        orig.length === 1;
      return {
        ok,
        details: ok
          ? "Adicionou 'p2' sem mutar original."
          : `Esperado ['p1','p2'] sem mutar orig, recebido ${JSON.stringify(out)}`,
      };
    });
    runCase("Remove ID quando já existe na lista", () => {
      const orig = ["p1", "p2"];
      const out = fn(orig, "p1") as string[];
      const ok = Array.isArray(out) && out.length === 1 && out[0] === "p2" && orig.length === 2;
      return {
        ok,
        details: ok
          ? "Removeu 'p1' sem mutar original."
          : `Esperado ['p2'], recebido ${JSON.stringify(out)}`,
      };
    });
  } else if (ticketCode === "TK-201") {
    runCase("Aplica 10% com 'dev10' (case-insensitive + espaços)", () => {
      const out = fn(200, "  dev10 ");
      const ok = out === 180;
      return { ok, details: ok ? "200 -> 180." : `Esperado 180, recebido ${JSON.stringify(out)}` };
    });
    runCase("Aplica 25% com 'EMBER25'", () => {
      const out = fn(100, "EMBER25");
      const ok = out === 75;
      return { ok, details: ok ? "100 -> 75." : `Esperado 75, recebido ${JSON.stringify(out)}` };
    });
    runCase("Aplica R$ 15 off com 'FRETE0' respeitando mínimo 0", () => {
      const outA = fn(50, "FRETE0");
      const outB = fn(10, "FRETE0");
      const ok = outA === 35 && outB === 0;
      return {
        ok,
        details: ok
          ? "50 -> 35 e 10 -> 0."
          : `Esperado 35 e 0, recebido ${JSON.stringify(outA)} e ${JSON.stringify(outB)}`,
      };
    });
    runCase("Ignora cupom inválido mantendo total", () => {
      const out = fn(120, "INVALIDO");
      const ok = out === 120;
      return { ok, details: ok ? "120 mantido." : `Esperado 120, recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-202") {
    const cart = [
      { id: "a", name: "Café", qty: 1, price: 25 },
      { id: "b", name: "Caneca", qty: 2, price: 40 },
    ];
    runCase("Incrementa quantidade corretamente sem mutar", () => {
      const out = fn(cart, "b", 1) as Array<{ id: string; qty: number }>;
      const bItem = Array.isArray(out) ? out.find((i) => i.id === "b") : null;
      const ok = bItem?.qty === 3 && cart[1].qty === 2;
      return {
        ok,
        details: ok ? "Caneca foi para qty 3 sem mutar original." : `Recebido ${JSON.stringify(out)}`,
      };
    });
    runCase("Remove item quando qty chega a 0 ou negativa", () => {
      const out = fn(cart, "a", -1) as Array<{ id: string; qty: number }>;
      const ok = Array.isArray(out) && out.length === 1 && out[0].id === "b";
      return {
        ok,
        details: ok ? "Item 'a' removido ao zerar." : `Esperado apenas item 'b', recebido ${JSON.stringify(out)}`,
      };
    });
  } else if (ticketCode === "TK-301") {
    const tickets = [
      { id: "1", title: "Ajustar botão login", priority: "P3" },
      { id: "2", title: "Corrigir login OAuth", priority: "P1" },
      { id: "3", title: "Beta login cache", priority: "P1" },
      { id: "4", title: "Alterar rodapé", priority: "P2" },
    ];
    runCase("Filtra por query case-insensitive e ordena P1 -> P2 -> P3 + A-Z", () => {
      const out = fn(tickets, "LOGIN") as Array<{ id: string }>;
      const ids = Array.isArray(out) ? out.map((t) => t.id) : [];
      const ok = ids.join(",") === "3,2,1";
      return {
        ok,
        details: ok
          ? "Ordem correta: #3 (P1 Beta), #2 (P1 Corrigir), #1 (P3 Ajustar)."
          : `Esperado IDs [3,2,1], recebido [${ids.join(",")}]`,
      };
    });
    runCase("Retorna todos ordenados quando query é vazia sem mutar original", () => {
      const out = fn(tickets, "") as Array<{ id: string }>;
      const ids = Array.isArray(out) ? out.map((t) => t.id) : [];
      const ok = ids.join(",") === "3,2,4,1" && tickets[0].id === "1";
      return {
        ok,
        details: ok ? "Todos ordenados sem mutar original." : `Esperado [3,2,4,1], recebido [${ids.join(",")}]`,
      };
    });
  } else if (ticketCode === "TK-302") {
    runCase("Rejeita senha fraca listando regras faltantes", () => {
      const out = fn("abc") as { valid?: boolean; score?: number; missing?: string[] };
      const ok =
        out &&
        out.valid === false &&
        out.score === 0 &&
        Array.isArray(out.missing) &&
        out.missing.length === 4;
      return {
        ok,
        details: ok ? "Score 0 e 4 regras em missing." : `Recebido ${JSON.stringify(out)}`,
      };
    });
    runCase("Calcula score parcial corretamente ('DevLearn9')", () => {
      const out = fn("DevLearn9") as { valid?: boolean; score?: number; missing?: string[] };
      const ok =
        out &&
        out.valid === false &&
        out.score === 3 &&
        Array.isArray(out.missing) &&
        out.missing.length === 1 &&
        out.missing[0] === "symbol";
      return {
        ok,
        details: ok ? "Score 3, faltando apenas 'symbol'." : `Recebido ${JSON.stringify(out)}`,
      };
    });
    runCase("Aprova senha forte ('DevLearn#9')", () => {
      const out = fn("DevLearn#9") as { valid?: boolean; score?: number; missing?: string[] };
      const ok =
        out &&
        out.valid === true &&
        out.score === 4 &&
        Array.isArray(out.missing) &&
        out.missing.length === 0;
      return {
        ok,
        details: ok ? "Senha forte aprovada (score 4/4)." : `Recebido ${JSON.stringify(out)}`,
      };
    });
  }

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    compileError: null,
    results,
  };
}
