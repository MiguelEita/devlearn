import { transpilePythonSubsetToJs } from "@/lib/python-subset";

export type TicketDifficulty = "JUNIOR" | "PLENO" | "SENIOR";

export type OfficeTrackSlug =
  | "fundamentos-de-javascript"
  | "logica-de-programacao"
  | "python-do-zero"
  | "html-e-css-na-pratica"
  | "git-e-github-essencial"
  | "sql-e-banco-de-dados";

export type NpcSpriteId = "carla" | "leo" | "marcos" | "bia" | "helena";

export interface TicketTestCaseResult {
  name: string;
  passed: boolean;
  details: string;
}

export interface OfficeTicket {
  code: string;
  trackSlug: OfficeTrackSlug;
  language: "javascript" | "python";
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
  // =========================================================================
  // TRILHA: JAVASCRIPT MODERNO (TK-101 .. TK-302)
  // =========================================================================
  {
    code: "TK-101",
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
    title: "Adicionar filtro por categoria no catálogo",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "E-commerce JS",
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
    hint: "Use if (!category || category === 'all') return products; e depois products.filter((item) => item.category === category).",
    starterCode: `function filterByCategory(products, category) {
  // TODO: Se category for 'all' ou vazio, retorne todos os produtos.
  // Caso contrário, retorne apenas os produtos daquela categoria.
  return products;
}`,
    solutionPreviewNote: "Clique nos botões de categoria no preview para testar seu filtro ao vivo!",
  },
  {
    code: "TK-102",
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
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
    hint: "Cheque favorites.includes(id): se true, retorne favorites.filter((item) => item !== id); senão, retorne [...favorites, id].",
    starterCode: `function toggleFavorite(favorites, id) {
  // TODO: Se o id já existe em favorites, remova-o.
  // Se não existir, adicione-o em um novo array.
  return favorites;
}`,
    solutionPreviewNote: "Clique nos corações do preview ao lado para testar o toggle ao vivo!",
  },
  {
    code: "TK-201",
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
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
      "Implemente applyCoupon(total, code) que recebe o valor numérico total e o código do cupom. Normalize o código (trim + toUpperCase): 'DEV10' aplica 10% de desconto, 'EMBER25' aplica 25% de desconto, 'FRETE0' subtrai 15 reais (mínimo 0). Qualquer outro código retorna total inalterado. Retorne o resultado arredondado para 2 casas decimais.",
    acceptanceCriteria: [
      "Aceitar códigos com espaços ou letras minúsculas (ex: ' dev10 ')",
      "'DEV10' -> 10% de desconto; 'EMBER25' -> 25% de desconto",
      "'FRETE0' -> subtrai 15, sem nunca retornar valor negativo (Math.max(0, ...))",
      "Cupom inválido retorna o total original sem erro",
    ],
    hint: "Faça const normalized = String(code || '').trim().toUpperCase();, calcule o novo valor e retorne Number(Math.max(0, result).toFixed(2)).",
    starterCode: `function applyCoupon(total, code) {
  // TODO: Normalize o cupom (trim + toUpperCase)
  // DEV10 -> 10% off | EMBER25 -> 25% off | FRETE0 -> -15 (mínimo 0)
  return total;
}`,
    solutionPreviewNote: "Digite DEV10, EMBER25 ou FRETE0 no checkout ao vivo para validar!",
  },
  {
    code: "TK-202",
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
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
    hint: "Use items.map(item => item.id === id ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0).",
    starterCode: `function updateCartQty(items, id, delta) {
  // TODO: Atualize a qty do item com o id informado somando delta.
  // Se a nova quantidade for <= 0, remova o item da lista.
  return items;
}`,
    solutionPreviewNote: "Clique em '+' e '-' no carrinho ao vivo para ver o item sumir ao zerar!",
  },
  {
    code: "TK-301",
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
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
        "Chamado P1 urgente! Precisamos de searchAndSortTickets(tickets, query) filtrando pelo título (case-insensitive) e ordenando P1 -> P2 -> P3, desempatando por título A-Z!",
      successSpeech:
        "Código de Sênior! O board de incidentes ficou rápido e perfeitamente ordenado.",
      failSpeech:
        "O ordenamento de prioridade P1/P2/P3 ou o desempate A-Z falhou em produção!",
    },
    briefing:
      "Implemente searchAndSortTickets(tickets, query) onde cada ticket possui { id, title, priority } ('P1' | 'P2' | 'P3'). Filtre os tickets cujo title contenha query (ignorando maiúsculas/minúsculas e espaços extras). Em seguida, ordene por prioridade (P1 primeiro, depois P2, depois P3) e, em caso de empate, por ordem alfabética de title (localeCompare).",
    acceptanceCriteria: [
      "Filtrar pelo título de forma case-insensitive (com query vazia retorna todos)",
      "Ordenar P1 antes de P2 e P2 antes de P3",
      "Desempatar tickets da mesma prioridade por título A -> Z",
      "Não mutar o array original de tickets",
    ],
    hint: "Crie um mapa { P1: 1, P2: 2, P3: 3 }, filtre com .filter(...) e ordene com .sort((a, b) => rank[a.priority] - rank[b.priority] || a.title.localeCompare(b.title)).",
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
    trackSlug: "fundamentos-de-javascript",
    language: "javascript",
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
      "Implemente evaluatePassword(password) retornando { valid: boolean, score: number, missing: string[] }. Valide 4 regras: (1) comprimento >= 8 -> 'length'; (2) letra maiúscula /[A-Z]/ -> 'uppercase'; (3) número /[0-9]/ -> 'number'; (4) símbolo /[!@#$%^&*]/ -> 'symbol'. O score é 4 - missing.length e valid é true apenas quando score === 4.",
    acceptanceCriteria: [
      "Checar todas as 4 regras: 'length', 'uppercase', 'number', 'symbol'",
      "Retornar score de 0 a 4 igual ao número de regras atendidas",
      "Retornar valid: true somente quando todas as 4 regras passarem",
      "Retornar missing contendo as chaves das regras que faltam",
    ],
    hint: "Crie const missing = [];, cheque cada regra, calcule const score = 4 - missing.length; e retorne { valid: score === 4, score, missing }.",
    starterCode: `function evaluatePassword(password) {
  const pwd = String(password || "");
  // TODO: Valide length (>=8), uppercase ([A-Z]), number ([0-9]), symbol ([!@#$%^&*])
  // Retorne { valid, score, missing }
  return { valid: false, score: 0, missing: ["length", "uppercase", "number", "symbol"] };
}`,
    solutionPreviewNote: "Digite senhas no medidor de segurança ao vivo para ver seu score reagir!",
  },

  // =========================================================================
  // TRILHA: LÓGICA DE PROGRAMAÇÃO & ALGORITMOS (LG-101 .. LG-302)
  // =========================================================================
  {
    code: "LG-101",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Classificador de Média Escolar",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "Sistemas Acadêmicos",
    fileName: "algoritmos/classificarAluno.js",
    functionName: "classificarAluno",
    npc: {
      id: "carla",
      name: "Carla",
      role: "Coordenadora de Produto",
      speech:
        "Fala dev! O colégio parceiro precisa de um algoritmo simples: recebe uma lista de notas, calcula a média e devolve 'APROVADO' (>= 7), 'RECUPERACAO' (>= 5) ou 'REPROVADO' (< 5).",
      successSpeech:
        "Mandou bem demais! O boletim automático já está classificando todos os alunos certinho!",
      failSpeech:
        "Opa! Alguns alunos receberam o status errado na média! Confere os limites 7 e 5 nos condicionais.",
    },
    briefing:
      "Implemente classificarAluno(notas) recebendo um array de números (ex: [8, 6, 7]). Calcule a média aritmética das notas. Se a média for >= 7 retorne 'APROVADO'; se for >= 5 e < 7 retorne 'RECUPERACAO'; caso contrário retorne 'REPROVADO'. Se a lista estiver vazia, retorne 'REPROVADO'.",
    acceptanceCriteria: [
      "Calcular corretamente a média aritmética de qualquer quantidade de notas",
      "Média >= 7 retorna 'APROVADO'",
      "Média >= 5 e < 7 retorna 'RECUPERACAO'",
      "Média < 5 (ou lista vazia) retorna 'REPROVADO'",
    ],
    hint: "Some todas as notas com um laço for, divida por notas.length e use if / else if / else.",
    starterCode: `function classificarAluno(notas) {
  // TODO: Calcule a média das notas e retorne:
  // "APROVADO" (média >= 7), "RECUPERACAO" (média >= 5) ou "REPROVADO" (< 5)
  return "REPROVADO";
}`,
    solutionPreviewNote: "Use 'Testar Localmente' para validar seu algoritmo em todos os cenários!",
  },
  {
    code: "LG-102",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Acumulador de Números Pares",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "Motor de Relatórios",
    fileName: "algoritmos/somarPares.js",
    functionName: "somarPares",
    npc: {
      id: "leo",
      name: "Léo",
      role: "Analista de Sistemas",
      speech:
        "Precisamos de um laço com condição! Implementa somarPares(numeros) percorrendo a lista e somando apenas os valores pares (resto da divisão por 2 igual a zero).",
      successSpeech:
        "Lógica afiada! O acumulador de pares passou em todos os testes de mesa!",
      failSpeech:
        "A soma não bateu! Lembre do operador módulo (% 2 === 0) e de começar o acumulador em 0.",
    },
    briefing:
      "Implemente somarPares(numeros) que recebe um array de números inteiros e retorna a soma apenas dos números pares. Se não houver nenhum número par (ou lista vazia), retorne 0.",
    acceptanceCriteria: [
      "Somar apenas os números divisíveis por 2 (n % 2 === 0)",
      "Ignorar números ímpares (positivos ou negativos)",
      "Retornar 0 quando não houver pares na lista",
    ],
    hint: "Crie let soma = 0;, percorra o array com for e, se num % 2 === 0, faça soma += num;.",
    starterCode: `function somarPares(numeros) {
  let soma = 0;
  // TODO: Percorra o array e some apenas os números pares (n % 2 === 0)
  return soma;
}`,
    solutionPreviewNote: "Teste seu laço + condição localmente antes de subir o deploy!",
  },
  {
    code: "LG-201",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Algoritmo de Caixa Eletrônico (Cédulas)",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "Fintech Core",
    fileName: "algoritmos/sacarNotas.js",
    functionName: "sacarNotas",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "Desafio clássico de lógica! Implementa sacarNotas(valor) devolvendo a MENOR quantidade de cédulas de 100, 50, 20, 10, 5 e 2 no formato { 100: x, 50: y, ... } (apenas notas usadas)!",
      successSpeech:
        "Show! O caixa eletrônico entregou o troco exato com o mínimo de cédulas!",
      failSpeech:
        "O caixa deu troco errado! Percorra das maiores notas (100) até as menores (2) usando divisão inteira e resto.",
    },
    briefing:
      "Implemente sacarNotas(valor) para um caixa eletrônico com cédulas de [100, 50, 20, 10, 5, 2]. Retorne um objeto indicando quantas cédulas de cada valor foram usadas (incluindo apenas as cédulas com quantidade > 0). Ex: sacarNotas(185) -> { 100: 1, 50: 1, 20: 1, 10: 1, 5: 1 }.",
    acceptanceCriteria: [
      "Usar sempre a menor quantidade possível de cédulas (algoritmo guloso)",
      "Incluir no objeto retornado apenas notas com quantidade maior que 0",
      "Funcionar para valores como 185, 70 e 40",
    ],
    hint: "Percorra [100, 50, 20, 10, 5, 2]: qtd = Math.floor(restante / nota); se qtd > 0, resultado[nota] = qtd e restante = restante % nota.",
    starterCode: `function sacarNotas(valor) {
  const cedulas = [100, 50, 20, 10, 5, 2];
  const resultado = {};
  let restante = valor;
  // TODO: Para cada cédula, calcule quantas cabem em restante e atualize restante
  return resultado;
}`,
    solutionPreviewNote: "Clássico exercício de divisão inteira e resto — teste localmente!",
  },
  {
    code: "LG-202",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Verificador de Palíndromo (Texto)",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "Processamento de Texto",
    fileName: "algoritmos/ehPalindromo.js",
    functionName: "ehPalindromo",
    npc: {
      id: "bia",
      name: "Bia",
      role: "QA Lead",
      speech:
        "Recebemos um ticket de validação de texto! Faz ehPalindromo(texto) ignorar maiúsculas e espaços, e retornar true se a frase for igual de trás pra frente (ex: 'Ame a ema')!",
      successSpeech:
        "Perfeito! Reconheceu até frases com espaços e maiúsculas misturadas!",
      failSpeech:
        "Falhou em frases com espaços ou maiúsculas! Lembra de limpar com toLowerCase() e remover espaços antes de inverter.",
    },
    briefing:
      "Implemente ehPalindromo(texto) que retorna true se texto puder ser lido igualmente da esquerda para a direita e da direita para a esquerda, ignorando espaços e diferenças entre maiúsculas e minúsculas (ex: 'Arara' -> true, 'Ame a ema' -> true, 'DevLearn' -> false).",
    acceptanceCriteria: [
      "Ignorar letras maiúsculas/minúsculas (case-insensitive)",
      "Ignorar espaços em branco na frase",
      "Retornar boolean (true ou false)",
    ],
    hint: "Limpe com const limpo = String(texto).toLowerCase().replace(/\\s+/g, ''); e compare limpo === limpo.split('').reverse().join('').",
    starterCode: `function ehPalindromo(texto) {
  // TODO: Converta para minúsculas, remova espaços e compare com o texto invertido
  return false;
}`,
    solutionPreviewNote: "Teste palavras e frases palíndromas antes de fazer deploy!",
  },
  {
    code: "LG-301",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Detector de Duplicados no Lote",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Integridade de Dados",
    fileName: "algoritmos/encontrarDuplicados.js",
    functionName: "encontrarDuplicados",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "Chamado P1! Um lote de pedidos veio com IDs repetidos. Cria encontrarDuplicados(lista) retornando um array ordenado apenas com os itens que apareceram 2 ou mais vezes (sem repetir na resposta)!",
      successSpeech:
        "Algoritmo super limpo! Identificamos todos os pedidos duplicados em milissegundos!",
      failSpeech:
        "O detector retornou duplicados repetidos ou fora de ordem! Use um conjunto/mapa de contagem e ordene no final.",
    },
    briefing:
      "Implemente encontrarDuplicados(lista) recebendo um array de números ou strings. Retorne um novo array contendo apenas os elementos que aparecem 2 ou mais vezes, sem repetir nenhum elemento na saída, em ordem crescente.",
    acceptanceCriteria: [
      "Identificar todos os valores que aparecem 2+ vezes",
      "Cada duplicado deve aparecer apenas UMA vez no retorno",
      "Retornar ordenado (números em ordem crescente ou strings A-Z)",
    ],
    hint: "Use um objeto/Map para contar ocorrências, filtre chaves com contagem >= 2 e ordene o resultado.",
    starterCode: `function encontrarDuplicados(lista) {
  // TODO: Conte a frequência de cada item e retorne os repetidos (únicos e ordenados)
  return [];
}`,
    solutionPreviewNote: "Use um mapa de frequências (O(n)) para performance de sênior!",
  },
  {
    code: "LG-302",
    trackSlug: "logica-de-programacao",
    language: "javascript",
    title: "Validador de Parênteses Balanceados (Pilha)",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Compiladores & Core",
    fileName: "algoritmos/balanceado.js",
    functionName: "balanceado",
    npc: {
      id: "helena",
      name: "Helena",
      role: "CTO",
      speech:
        "Desafio nível entrevista de big tech! Implementa balanceado(expressao) usando uma Pilha (Stack) para validar se (), [] e {} abrem e fecham na ordem certa!",
      successSpeech:
        "Impressionante! Pilha implementada com precisão cirúrgica — nível Staff Engineer!",
      failSpeech:
        "A pilha deixou passar um fechamento trocado como '([)]' ou esqueceu parêntese aberto no final!",
    },
    briefing:
      "Implemente balanceado(expressao) que verifica se todos os símbolos '()', '[]' e '{}' na string expressao estão corretamente abertos e fechados na ordem correta (ignorando outros caracteres). Ex: '({[]})' -> true, '([)]' -> false, '((' -> false.",
    acceptanceCriteria: [
      "Validar os três pares: (), [] e {}",
      "Rejeitar fechamentos fora de ordem como '([)]'",
      "Rejeitar sobras abertas como '((' ou fechamento sem abertura como ')'",
    ],
    hint: "Use uma pilha array: ao abrir '(', '[', '{' faça push; ao fechar, dê pop e verifique se corresponde ao par esperado. No fim, pilha.length === 0.",
    starterCode: `function balanceado(expressao) {
  const pilha = [];
  // TODO: Empilhe aberturas e valide cada fechamento com o topo da pilha
  return false;
}`,
    solutionPreviewNote: "Algoritmo clássico de estrutura de dados (Pilha / Stack)!",
  },

  // =========================================================================
  // TRILHA: PYTHON DO ZERO (PY-101 .. PY-302) — SINTAXE PYTHON REAL!
  // =========================================================================
  {
    code: "PY-101",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Gerador de E-mail Corporativo em Python",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "Automação & RH (Python)",
    fileName: "scripts/gerar_email.py",
    functionName: "gerar_email",
    npc: {
      id: "carla",
      name: "Carla",
      role: "Product Manager",
      speech:
        "Bem-vindo ao time de Python! Primeiro chamado: cria a função gerar_email(nome_completo) pegando o primeiro e o último nome em minúsculas no formato primeiro.ultimo@devlearn.com!",
      successSpeech:
        "Python puro e elegante! Os novos colaboradores já receberam seus e-mails automáticos!",
      failSpeech:
        "Opa! O e-mail saiu com espaços ou maiúsculas! Usa .strip().lower().split() e f-string!",
    },
    briefing:
      "Implemente em Python a função gerar_email(nome_completo) que remove espaços extras, converte para minúsculas, separa as palavras e retorna f'{primeiro}.{ultimo}@devlearn.com'. Se houver apenas 1 palavra, retorne f'{primeiro}@devlearn.com'.",
    acceptanceCriteria: [
      "Remover espaços extras e converter tudo para minúsculas",
      "Usar primeiro e último nome separados por ponto (ex: 'Ana Maria Silva' -> 'ana.silva@devlearn.com')",
      "Funcionar também para nome simples (ex: 'Miguel' -> 'miguel@devlearn.com')",
    ],
    hint: "Use partes = nome_completo.strip().lower().split(). Se len(partes) == 1 retorne f'{partes[0]}@devlearn.com', senão f'{partes[0]}.{partes[-1]}@devlearn.com'.",
    starterCode: `def gerar_email(nome_completo):
    # TODO: Limpe espaços, deixe minúsculo e separe com .split()
    # Retorne primeiro.ultimo@devlearn.com (ou primeiro@devlearn.com se 1 nome)
    return ""`,
    solutionPreviewNote: "Escreva em Python de verdade (def, .strip(), .split(), f-strings)!",
  },
  {
    code: "PY-102",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Monitor de Alertas de Temperatura (IoT)",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 50,
    department: "Data & IoT (Python)",
    fileName: "scripts/alertas_calor.py",
    functionName: "alertas_calor",
    npc: {
      id: "leo",
      name: "Léo",
      role: "Engenheiro de Dados",
      speech:
        "Os sensores do data center mandaram várias temperaturas! Faz alertas_calor(leituras, limite) retornar uma nova lista só com as temperaturas >= limite!",
      successSpeech:
        "Boa! O painel de monitoramento já disparou os alertas de superaquecimento!",
      failSpeech:
        "Algo falhou no filtro de temperaturas! Confere se você usou >= limite e retornou uma lista.",
    },
    briefing:
      "Implemente alertas_calor(leituras, limite) em Python recebendo uma lista de números e um limite. Retorne uma lista contendo apenas as temperaturas maiores ou iguais (>=) ao limite, mantendo a ordem original.",
    acceptanceCriteria: [
      "Incluir temperaturas estritamente maiores OU iguais ao limite",
      "Retornar lista vazia [] se nenhuma leitura atingir o limite",
      "Preservar a ordem original das leituras",
    ],
    hint: "Crie alertas = [], percorra for temp in leituras: e se temp >= limite: alertas.append(temp).",
    starterCode: `def alertas_calor(leituras, limite):
    alertas = []
    # TODO: Adicione em alertas apenas as temperaturas >= limite
    return alertas`,
    solutionPreviewNote: "Use laço for + .append() em Python e teste localmente!",
  },
  {
    code: "PY-201",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Resumo de Vendas por Categoria (Dicionários)",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "Analytics (Python)",
    fileName: "scripts/total_por_categoria.py",
    functionName: "total_por_categoria",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead Python",
      speech:
        "O financeiro pediu um relatório agrupado! Implementa total_por_categoria(vendas) somando o campo 'valor' de cada venda dentro de um dicionário organizado por 'categoria'!",
      successSpeech:
        "Dicionários dominados! O dashboard financeiro já atualizou os totais por categoria!",
      failSpeech:
        "O agrupamento por categoria não bateu! Usa totais[cat] = totais.get(cat, 0) + item['valor'].",
    },
    briefing:
      "Implemente total_por_categoria(vendas) em Python recebendo uma lista de dicionários no formato {'categoria': 'tech', 'valor': 100}. Retorne um dicionário onde cada chave é a categoria e o valor é a soma total das vendas daquela categoria.",
    acceptanceCriteria: [
      "Somar corretamente múltiplas vendas da mesma categoria",
      "Retornar {} quando a lista de vendas estiver vazia",
      "Trabalhar com dicionários Python (.get ou verificação 'in')",
    ],
    hint: "Crie totais = {}, faça for venda in vendas:, cat = venda['categoria'], totais[cat] = totais.get(cat, 0) + venda['valor'].",
    starterCode: `def total_por_categoria(vendas):
    totais = {}
    # TODO: Some venda["valor"] agrupando por venda["categoria"]
    return totais`,
    solutionPreviewNote: "Pratique dicionários Python (Mundo 3 do Curso em Vídeo)!",
  },
  {
    code: "PY-202",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Analisador de Latência do Servidor",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 100,
    department: "SRE & Observabilidade",
    fileName: "scripts/analisar_latencia.py",
    functionName: "analisar_latencia",
    npc: {
      id: "bia",
      name: "Bia",
      role: "QA & SRE Lead",
      speech:
        "Precisamos monitorar a API! Cria analisar_latencia(tempos) retornando um dicionário {'media': ..., 'maximo': ..., 'minimo': ...} com a média arredondada para 1 casa decimal!",
      successSpeech:
        "Métricas de SRE no ar! Média, pico e mínimo funcionando perfeitamente!",
      failSpeech:
        "As estatísticas não bateram! Lembra de usar sum(), len(), max(), min() e round(media, 1).",
    },
    briefing:
      "Implemente analisar_latencia(tempos) em Python recebendo uma lista de tempos em ms. Retorne {'media': round(media, 1), 'maximo': max(tempos), 'minimo': min(tempos)}. Se tempos estiver vazia, retorne {'media': 0, 'maximo': 0, 'minimo': 0}.",
    acceptanceCriteria: [
      "Calcular média com round(..., 1), máximo e mínimo usando funções nativas do Python",
      "Tratar lista vazia retornando zeros sem divisão por zero",
      "Retornar dicionário com chaves exatas: 'media', 'maximo' e 'minimo'",
    ],
    hint: "Se len(tempos) == 0 retorne {'media': 0, 'maximo': 0, 'minimo': 0}. Senão calcule media = round(sum(tempos) / len(tempos), 1).",
    starterCode: `def analisar_latencia(tempos):
    if len(tempos) == 0:
        return {"media": 0, "maximo": 0, "minimo": 0}
    # TODO: Calcule media (round com 1 casa), maximo e minimo
    return {"media": 0, "maximo": 0, "minimo": 0}`,
    solutionPreviewNote: "Use sum(), len(), min(), max() e round() nativos do Python!",
  },
  {
    code: "PY-301",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Contador de Frequência de Palavras em Logs",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Engenharia de Dados",
    fileName: "scripts/contar_palavras.py",
    functionName: "contar_palavras",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead Python",
      speech:
        "Chamado P1 de dados! Precisamos analisar os logs: faz contar_palavras(texto) quebrar o texto em palavras minúsculas (ignorando espaços extras) e retornar um dicionário com a contagem de cada palavra!",
      successSpeech:
        "Análise de logs rodando liso! Pipeline de NLP aprovado em produção!",
      failSpeech:
        "A contagem de palavras falhou! Confere .lower().split() para ignorar maiúsculas e múltiplos espaços.",
    },
    briefing:
      "Implemente contar_palavras(texto) em Python que converte texto para minúsculas, divide por espaços (ignorando múltiplos espaços) e retorna um dicionário mapeando cada palavra ao número de ocorrências. Texto vazio retorna {}.",
    acceptanceCriteria: [
      "Ignorar diferenças entre maiúsculas e minúsculas ('Erro' e 'erro' somam juntas)",
      "Ignorar espaços extras no início, fim ou entre palavras",
      "Retornar {} para texto vazio ou apenas espaços",
    ],
    hint: "Faça palavras = texto.lower().split(), crie contagem = {} e para cada p em palavras: contagem[p] = contagem.get(p, 0) + 1.",
    starterCode: `def contar_palavras(texto):
    contagem = {}
    # TODO: Converta para minúsculas, quebre com .split() e conte cada palavra
    return contagem`,
    solutionPreviewNote: "Base de análise de texto e processamento de logs em Python!",
  },
  {
    code: "PY-302",
    trackSlug: "python-do-zero",
    language: "python",
    title: "Normalizador & Deduplicador de Cadastros",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 180,
    department: "Dados & CRM (Python)",
    fileName: "scripts/limpar_emails.py",
    functionName: "limpar_emails",
    npc: {
      id: "helena",
      name: "Helena",
      role: "CTO",
      speech:
        "Base de CRM veio toda suja! Implementa limpar_emails(lista) removendo espaços, deixando minúsculo, descartando itens sem '@' e retornando a lista SEM duplicados e em ordem alfabética!",
      successSpeech:
        "Limpeza de dados impecável! Base de CRM 100% higienizada e ordenada!",
      failSpeech:
        "Ainda sobrou e-mail duplicado, inválido ou fora de ordem! Combina .strip().lower(), filtro com '@' e sorted(set(...)).",
    },
    briefing:
      "Implemente limpar_emails(lista) em Python recebendo uma lista de strings. Para cada item: remova espaços extras (.strip()) e converta para minúsculas (.lower()). Mantenha apenas os que contêm '@' e não começam nem terminam com '@'. Retorne uma lista única (sem duplicados) ordenada de A a Z.",
    acceptanceCriteria: [
      "Remover espaços e converter todos os e-mails para minúsculas",
      "Descartar strings inválidas que não contêm '@' (ou só '@')",
      "Remover duplicados e retornar em ordem alfabética (sorted)",
    ],
    hint: "Percorra a lista, limpe com email = item.strip().lower(), cheque '@' in email e adicione em validos; no final retorne sorted(set(validos)).",
    starterCode: `def limpar_emails(lista):
    validos = []
    # TODO: Limpe, valide se contém '@' e retorne lista única ordenada (sorted + set)
    return validos`,
    solutionPreviewNote: "Higienização de dados real com Python (set + sorted)!",
  },

  // =========================================================================
  // TRILHA: HTML & CSS NA PRÁTICA (WEB-101 .. WEB-301)
  // =========================================================================
  {
    code: "WEB-101",
    trackSlug: "html-e-css-na-pratica",
    language: "javascript",
    title: "Montar classes CSS dinamicamente (classNames)",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 60,
    department: "Frontend & UI",
    fileName: "src/ui/buildClassList.js",
    functionName: "buildClassList",
    npc: {
      id: "leo",
      name: "Léo",
      role: "UI Designer",
      speech:
        "E aí! Nosso componente de botão precisa juntar classes CSS ignorando valores vazios, falsos ou nulos. Monta o helper buildClassList!",
      successSpeech: "Classes limpinhas sem espaços sobrando no HTML! Show!",
      failSpeech: "Sobrou espaço vazio ou valor falsy na string de classes — confere o filter!",
    },
    briefing:
      "Implemente buildClassList(items) que recebe um array com strings e valores falsy (null, undefined, false, ''). Retorne uma única string separada por espaço contendo apenas as classes válidas (com .trim()).",
    acceptanceCriteria: [
      "Ignorar null, undefined, false e strings vazias",
      "Remover espaços extras de cada classe válida",
      "Juntar as classes válidas separadas por um único espaço",
    ],
    hint: "Use items.filter((c) => typeof c === 'string' && c.trim().length > 0).map((c) => c.trim()).join(' ').",
    starterCode: `function buildClassList(items) {
  // TODO: Filtre apenas strings não vazias, faça trim e junte com espaço
  return "";
}`,
    solutionPreviewNote: "Igual à lib clsx usada em projetos React/Tailwind reais!",
  },
  {
    code: "WEB-201",
    trackSlug: "html-e-css-na-pratica",
    language: "javascript",
    title: "Calcular largura real do Box Model (content-box vs border-box)",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 110,
    department: "Design System",
    fileName: "src/ui/calcBoxWidth.js",
    functionName: "calcBoxWidth",
    npc: {
      id: "bia",
      name: "Bia",
      role: "QA Engineer",
      speech:
        "O layout quebrou no Safari porque misturaram content-box com border-box! Escreve calcBoxWidth para nossa ferramenta de inspeção.",
      successSpeech: "Cálculo do Box Model 100% exato!",
      failSpeech: "Lembra que em content-box o padding e a borda somam dos DOIS lados (×2)!",
    },
    briefing:
      "Implemente calcBoxWidth(width, paddingX, borderX, boxSizing). Se boxSizing === 'border-box', retorne width. Caso contrário ('content-box'), retorne width + paddingX * 2 + borderX * 2.",
    acceptanceCriteria: [
      "Retornar width direto quando boxSizing === 'border-box'",
      "Somar paddingX * 2 e borderX * 2 quando boxSizing === 'content-box'",
    ],
    hint: "if (boxSizing === 'border-box') return width; return width + paddingX * 2 + borderX * 2;",
    starterCode: `function calcBoxWidth(width, paddingX, borderX, boxSizing) {
  // TODO: Calcule a largura total conforme boxSizing
  return width;
}`,
    solutionPreviewNote: "Entender Box Model salva horas debugando CSS!",
  },
  {
    code: "WEB-301",
    trackSlug: "html-e-css-na-pratica",
    language: "javascript",
    title: "Calcular Breakpoint Responsivo Mobile-First",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 160,
    department: "Arquitetura Frontend",
    fileName: "src/ui/getGridColumns.js",
    functionName: "getGridColumns",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "Precisamos definir quantas colunas o grid responsivo renderiza conforme a largura da tela em pixels (Mobile-First). Bora implementar!",
      successSpeech: "Grid responsivo redondinho do celular ao monitor 4K!",
      failSpeech: "Confere os limites: < 640 => 1, < 1024 => 2, < 1280 => 3, >= 1280 => 4!",
    },
    briefing:
      "Implemente getGridColumns(screenWidth): retorne 1 se screenWidth < 640 (mobile), 2 se < 1024 (tablet), 3 se < 1280 (notebook) e 4 se >= 1280 (desktop grande).",
    acceptanceCriteria: [
      "screenWidth < 640 retorna 1",
      "640 a 1023 retorna 2",
      "1024 a 1279 retorna 3",
      ">= 1280 retorna 4",
    ],
    hint: "Use if (screenWidth < 640) return 1; if (screenWidth < 1024) return 2; if (screenWidth < 1280) return 3; return 4;",
    starterCode: `function getGridColumns(screenWidth) {
  // TODO: Retorne 1, 2, 3 ou 4 colunas conforme a largura da tela
  return 1;
}`,
    solutionPreviewNote: "Breakpoints reais inspirados no Tailwind CSS!",
  },

  // =========================================================================
  // TRILHA: GIT & GITHUB ESSENCIAL (GIT-101 .. GIT-301)
  // =========================================================================
  {
    code: "GIT-101",
    trackSlug: "git-e-github-essencial",
    language: "javascript",
    title: "Validar Padrão Conventional Commits no CI",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 60,
    department: "DevOps & CI",
    fileName: "scripts/validateCommit.js",
    functionName: "isValidCommitMessage",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "O pessoal andou subindo commit escrito 'ajustes'! Cria a função isValidCommitMessage para aceitar só Conventional Commits (feat:, fix:, docs:, refactor:).",
      successSpeech: "Histórico do Git limpo e padronizado no CI!",
      failSpeech: "Confere se a mensagem começa com feat:, fix:, docs: ou refactor: seguido de descrição!",
    },
    briefing:
      "Implemente isValidCommitMessage(msg) que retorna true se a string (após trim) começar com 'feat: ', 'fix: ', 'docs: ' ou 'refactor: ' seguido de pelo menos 3 caracteres de descrição.",
    acceptanceCriteria: [
      "Aceitar prefixos feat:, fix:, docs:, refactor: com espaço e descrição (>= 3 chars)",
      "Rejeitar mensagens soltas como 'arrumei' ou 'fix: ' sem descrição",
    ],
    hint: "Use /^(feat|fix|docs|refactor):\\s+.{3,}$/.test(msg.trim()).",
    starterCode: `function isValidCommitMessage(msg) {
  // TODO: Valide se msg segue Conventional Commits com descrição >= 3 caracteres
  return false;
}`,
    solutionPreviewNote: "Usado em hooks do Git (Husky/Commitlint) em empresas reais!",
  },
  {
    code: "GIT-201",
    trackSlug: "git-e-github-essencial",
    language: "javascript",
    title: "Gerar Nome Limpo de Branch a partir de um Ticket",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 110,
    department: "Engenharia",
    fileName: "scripts/branchName.js",
    functionName: "buildBranchName",
    npc: {
      id: "carla",
      name: "Carla",
      role: "Product Manager",
      speech:
        "Queremos um botão no Jira que gera o nome da branch automaticamente a partir do tipo e título da tarefa. Faz pra gente!",
      successSpeech: "Nomes de branch padronizados em todo o repositório!",
      failSpeech: "Confere a conversão para minúsculas e substituição de espaços por hífen!",
    },
    briefing:
      "Implemente buildBranchName(type, title) que recebe um tipo (ex: 'feat') e um título (ex: 'Add Login Page') e retorna '<type>/<slug>' tudo em minúsculas, trocando espaços/caracteres especiais por '-' (sem hífens duplicados nem no início/fim).",
    acceptanceCriteria: [
      "Formato '<type>/<slug>' em letras minúsculas",
      "Substituir espaços e símbolos por um único hífen '-'",
      "Remover hífens extras no começo ou fim do slug",
    ],
    hint: "const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); return `${type.toLowerCase()}/${slug}`;",
    starterCode: `function buildBranchName(type, title) {
  // TODO: Retorne "<type>/<slug-em-minusculas>"
  return "";
}`,
    solutionPreviewNote: "Automação real de fluxo Git usada no mercado!",
  },
  {
    code: "GIT-301",
    trackSlug: "git-e-github-essencial",
    language: "javascript",
    title: "Detectar Marcadores de Conflito Esquecidos no Código",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 160,
    department: "Release Guard",
    fileName: "scripts/checkConflicts.js",
    functionName: "hasConflictMarkers",
    npc: {
      id: "helena",
      name: "Helena",
      role: "Head de Engenharia",
      speech:
        "Alerta P1! Alguém deu merge com marcadores <<<<<<< esquecidos no código e quebrou a build! Cria o detector hasConflictMarkers agora!",
      successSpeech: "Nenhum conflito esquecido passa pelo nosso pipeline nunca mais!",
      failSpeech: "Verifique se alguma linha começa com '<<<<<<<', '=======' ou '>>>>>>>'!",
    },
    briefing:
      "Implemente hasConflictMarkers(fileContent) que retorna true se o conteúdo do arquivo possuir qualquer linha iniciada por '<<<<<<<', '=======' ou '>>>>>>>', e false caso contrário.",
    acceptanceCriteria: [
      "Detectar linhas começando com '<<<<<<<', '=======' ou '>>>>>>>'",
      "Retornar false para código limpo normal (mesmo contendo ===)",
    ],
    hint: "Divida com fileContent.split(/\\r?\\n/) e use .some((line) => /^(<{7}|={7}|>{7})/.test(line.trimStart())).",
    starterCode: `function hasConflictMarkers(fileContent) {
  // TODO: Retorne true se houver marcadores de conflito de merge no arquivo
  return false;
}`,
    solutionPreviewNote: "Verificação real de pre-commit / CI!",
  },

  // =========================================================================
  // TRILHA: SQL & BANCO DE DADOS (SQL-101 .. SQL-301)
  // =========================================================================
  {
    code: "SQL-101",
    trackSlug: "sql-e-banco-de-dados",
    language: "javascript",
    title: "Simular SELECT ... WHERE ... ORDER BY ... LIMIT",
    priority: "P3",
    difficulty: "JUNIOR",
    xpReward: 60,
    department: "Dados & Backend",
    fileName: "src/db/queryTopUsers.js",
    functionName: "queryTopActiveUsers",
    npc: {
      id: "carla",
      name: "Carla",
      role: "Product Manager",
      speech:
        "Precisamos de uma consulta que filtre usuários não banidos (WHERE isBanned === false), ordene por xp decrescente (ORDER BY DESC) e limite a N resultados (LIMIT)!",
      successSpeech: "Top N do banco respondendo certinho!",
      failSpeech: "Lembra de filtrar isBanned === false, não mutar o array original, ordenar por xp DESC e aplicar slice(0, limit)!",
    },
    briefing:
      "Implemente queryTopActiveUsers(rows, limit) recebendo uma tabela de usuários ({ username, xp, isBanned }). Filtre onde !row.isBanned, ordene por xp decrescente (DESC) sem mutar rows e retorne os `limit` primeiros usernames (array de strings).",
    acceptanceCriteria: [
      "Filtrar apenas registros com isBanned === false",
      "Ordenar por xp do maior para o menor",
      "Retornar array com até `limit` usernames",
    ],
    hint: "return rows.filter((u) => !u.isBanned).sort((a, b) => b.xp - a.xp).slice(0, limit).map((u) => u.username);",
    starterCode: `function queryTopActiveUsers(rows, limit) {
  // TODO: WHERE !isBanned ORDER BY xp DESC LIMIT limit -> retorne array de usernames
  return [];
}`,
    solutionPreviewNote: "Mesma lógica exata de um SELECT ... WHERE ... ORDER BY ... LIMIT!",
  },
  {
    code: "SQL-201",
    trackSlug: "sql-e-banco-de-dados",
    language: "javascript",
    title: "Simular GROUP BY + SUM + HAVING em Relatório",
    priority: "P2",
    difficulty: "PLENO",
    xpReward: 110,
    department: "Analytics SQL",
    fileName: "src/db/groupByCategory.js",
    functionName: "groupSalesHaving",
    npc: {
      id: "marcos",
      name: "Marcos",
      role: "Tech Lead",
      speech:
        "A diretoria quer um relatório GROUP BY categoria com SUM(valor), mas só das categorias com HAVING total >= minTotal!",
      successSpeech: "Agregação + HAVING funcionando igual PostgreSQL!",
      failSpeech: "Confere se está somando os valores por categoria e removendo quem ficou abaixo de minTotal!",
    },
    briefing:
      "Implemente groupSalesHaving(sales, minTotal) recebendo registros { category, amount }. Agrupe somando amount por category e retorne um objeto contendo apenas as categorias cujo total seja >= minTotal.",
    acceptanceCriteria: [
      "Somar amount por category (GROUP BY)",
      "Manter apenas categorias com total >= minTotal (HAVING)",
    ],
    hint: "Primeiro some em um objeto `totals[s.category] = (totals[s.category] || 0) + s.amount`, depois filtre as chaves >= minTotal.",
    starterCode: `function groupSalesHaving(sales, minTotal) {
  // TODO: GROUP BY category, SUM(amount), HAVING total >= minTotal
  return {};
}`,
    solutionPreviewNote: "Prática direta de GROUP BY + HAVING!",
  },
  {
    code: "SQL-301",
    trackSlug: "sql-e-banco-de-dados",
    language: "javascript",
    title: "Simular LEFT JOIN entre Usuários e Pedidos",
    priority: "P1",
    difficulty: "SENIOR",
    xpReward: 160,
    department: "Database Core",
    fileName: "src/db/leftJoinOrders.js",
    functionName: "leftJoinUserOrders",
    npc: {
      id: "helena",
      name: "Helena",
      role: "Head de Engenharia",
      speech:
        "Um dev usou INNER JOIN e os clientes sem pedido sumiram do dashboard! Implementa o LEFT JOIN juntando users com a contagem de pedidos de cada um (0 se não tiver pedido).",
      successSpeech: "LEFT JOIN perfeito — nenhum usuário ficou de fora!",
      failSpeech: "Todo usuário da tabela `users` precisa aparecer no resultado, mesmo com orderCount: 0!",
    },
    briefing:
      "Implemente leftJoinUserOrders(users, orders) recebendo users ({ id, username }) e orders ({ id, userId }). Retorne um array com um objeto `{ username, orderCount }` para CADA usuário de users (incluindo quem tem 0 pedidos).",
    acceptanceCriteria: [
      "Preservar 100% dos usuários da tabela da esquerda na mesma ordem",
      "Contar corretamente quantos orders têm order.userId === user.id",
    ],
    hint: "Para cada user, conte quantos pedidos têm o.userId === user.id e retorne { username: user.username, orderCount }.",
    starterCode: `function leftJoinUserOrders(users, orders) {
  // TODO: Retorne [{ username, orderCount }] para todos os usuários (LEFT JOIN)
  return [];
}`,
    solutionPreviewNote: "Visualização prática de como um LEFT JOIN + COUNT funciona por baixo dos panos!",
  },
];

export function resolveOfficeTrackSlug(
  track: { slug: string; title: string } | null | undefined
): OfficeTrackSlug {
  if (!track) return "fundamentos-de-javascript";
  if (
    track.slug === "logica-de-programacao" ||
    track.slug === "python-do-zero" ||
    track.slug === "fundamentos-de-javascript" ||
    track.slug === "html-e-css-na-pratica" ||
    track.slug === "git-e-github-essencial" ||
    track.slug === "sql-e-banco-de-dados"
  ) {
    return track.slug;
  }
  const lower = `${track.slug} ${track.title}`.toLowerCase();
  if (lower.includes("python") || lower.includes("django") || lower.includes("pandas")) {
    return "python-do-zero";
  }
  if (lower.includes("logica") || lower.includes("lógica") || lower.includes("algoritm")) {
    return "logica-de-programacao";
  }
  if (lower.includes("html") || lower.includes("css") || lower.includes("flexbox")) {
    return "html-e-css-na-pratica";
  }
  if (lower.includes("git") || lower.includes("github")) {
    return "git-e-github-essencial";
  }
  if (lower.includes("sql") || lower.includes("postgres") || lower.includes("banco")) {
    return "sql-e-banco-de-dados";
  }
  return "fundamentos-de-javascript";
}

export function getTicketsForTrack(trackSlug: OfficeTrackSlug): OfficeTicket[] {
  return OFFICE_TICKETS.filter((t) => t.trackSlug === trackSlug);
}

export function getTicketByCode(code: string): OfficeTicket | undefined {
  return OFFICE_TICKETS.find((t) => t.code === code);
}

export interface CareerRankInfo {
  level: 1 | 2 | 3 | 4 | 5;
  role: string;
  shortBadge: string;
  accent: "muted" | "sage" | "ochre" | "ember" | "violet";
  nextRole: string | null;
  neededForNext: number;
  promotionSpeech: string;
}

export function getCareerRank(completedTicketsCount: number): CareerRankInfo {
  if (completedTicketsCount >= 10) {
    return {
      level: 5,
      role: "Tech Lead",
      shortBadge: "TECH LEAD",
      accent: "violet",
      nextRole: null,
      neededForNext: 0,
      promotionSpeech:
        "Parabéns! Você dominou a produção em múltiplas frentes e acaba de ser promovido(a) a Tech Lead da DevLearn Studio!",
    };
  }
  if (completedTicketsCount >= 6) {
    return {
      level: 4,
      role: "Dev Sênior",
      shortBadge: "SÊNIOR",
      accent: "ember",
      nextRole: "Tech Lead",
      neededForNext: 10 - completedTicketsCount,
      promotionSpeech:
        "Entrega impecável! O RH aprovou sua promoção para Dev Sênior — agora seu crachá brilha no Ranking e no Perfil!",
    };
  }
  if (completedTicketsCount >= 3) {
    return {
      level: 3,
      role: "Dev Pleno",
      shortBadge: "PLENO",
      accent: "ochre",
      nextRole: "Dev Sênior",
      neededForNext: 6 - completedTicketsCount,
      promotionSpeech:
        "Mandou muito bem nos chamados! Você subiu para Dev Pleno — já dá pra liderar deploys mais pesados!",
    };
  }
  if (completedTicketsCount >= 1) {
    return {
      level: 2,
      role: "Dev Júnior",
      shortBadge: "JÚNIOR",
      accent: "sage",
      nextRole: "Dev Pleno",
      neededForNext: 3 - completedTicketsCount,
      promotionSpeech:
        "Primeiro deploy em produção aprovado! Bem-vindo(a) oficialmente ao time como Dev Júnior!",
    };
  }
  return {
    level: 1,
    role: "Estagiário(a)",
    shortBadge: "ESTAGIÁRIO",
    accent: "muted",
    nextRole: "Dev Júnior",
    neededForNext: 1,
    promotionSpeech: "Entregue seu primeiro chamado para garantir a efetivação como Dev Júnior!",
  };
}

export function compileUserFunction(
  code: string,
  functionName: string,
  language: "javascript" | "python" = "javascript"
): { fn: ((...args: unknown[]) => unknown) | null; error: string | null } {
  try {
    const jsCode = language === "python" ? transpilePythonSubsetToJs(code) : code;
    const factory = new Function(
      `"use strict";\n${jsCode}\nreturn typeof ${functionName} === "function" ? ${functionName} : null;`
    );
    const fn = factory() as ((...args: unknown[]) => unknown) | null;
    if (!fn) {
      const hintSig =
        language === "python"
          ? `def ${functionName}(...):`
          : `function ${functionName}(...)`;
      return {
        fn: null,
        error: `Função ${functionName} não encontrada. Mantenha a assinatura ${hintSig}.`,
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

  const { fn, error } = compileUserFunction(code, ticket.functionName, ticket.language);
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
      const ok = Array.isArray(out) && out.length === 2 && out.every((item) => item.category === "hardware");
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
      const ok = Array.isArray(out) && out.length === 2 && out.includes("p1") && out.includes("p2") && orig.length === 1;
      return { ok, details: ok ? "Adicionou 'p2' sem mutar original." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Remove ID quando já existe na lista", () => {
      const orig = ["p1", "p2"];
      const out = fn(orig, "p1") as string[];
      const ok = Array.isArray(out) && out.length === 1 && out[0] === "p2" && orig.length === 2;
      return { ok, details: ok ? "Removeu 'p1' sem mutar original." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-201") {
    runCase("Aplica 10% com 'dev10' (case-insensitive + espaços)", () => {
      const out = fn(200, "  dev10 ");
      return { ok: out === 180, details: out === 180 ? "200 -> 180." : `Esperado 180, recebido ${JSON.stringify(out)}` };
    });
    runCase("Aplica 25% com 'EMBER25'", () => {
      const out = fn(100, "EMBER25");
      return { ok: out === 75, details: out === 75 ? "100 -> 75." : `Esperado 75, recebido ${JSON.stringify(out)}` };
    });
    runCase("Aplica R$ 15 off com 'FRETE0' respeitando mínimo 0", () => {
      const a = fn(50, "FRETE0");
      const b = fn(10, "FRETE0");
      const ok = a === 35 && b === 0;
      return { ok, details: ok ? "50 -> 35 e 10 -> 0." : `Recebido ${JSON.stringify(a)} e ${JSON.stringify(b)}` };
    });
    runCase("Ignora cupom inválido", () => {
      const out = fn(120, "INVALIDO");
      return { ok: out === 120, details: out === 120 ? "120 mantido." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-202") {
    const base = [
      { id: "a", name: "Café", qty: 1, price: 25 },
      { id: "b", name: "Caneca", qty: 2, price: 40 },
    ];
    runCase("Incrementa quantidade sem mutar original", () => {
      const orig = base.map((x) => ({ ...x }));
      const out = fn(orig, "b", 1) as Array<{ id: string; qty: number }>;
      const ok = out?.find((i) => i.id === "b")?.qty === 3 && orig[1].qty === 2;
      return { ok, details: ok ? "Caneca foi para qty 3 sem mutar." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Remove item quando qty <= 0", () => {
      const orig = base.map((x) => ({ ...x }));
      const out = fn(orig, "a", -1) as Array<{ id: string }>;
      const ok = Array.isArray(out) && out.length === 1 && out[0].id === "b";
      return { ok, details: ok ? "Item 'a' removido ao zerar." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "TK-301") {
    const tickets = [
      { id: "1", title: "Ajustar botão login", priority: "P3" },
      { id: "2", title: "Corrigir login OAuth", priority: "P1" },
      { id: "3", title: "Beta login cache", priority: "P1" },
      { id: "4", title: "Alterar rodapé", priority: "P2" },
    ];
    runCase("Filtra por query e ordena P1 -> P2 -> P3 + A-Z", () => {
      const out = fn(tickets, "LOGIN") as Array<{ id: string }>;
      const ids = Array.isArray(out) ? out.map((t) => t.id).join(",") : "";
      const ok = ids === "3,2,1";
      return { ok, details: ok ? "Ordem correta [3,2,1]." : `Esperado [3,2,1], recebido [${ids}]` };
    });
    runCase("Ordena todos com query vazia sem mutar", () => {
      const orig = tickets.map((t) => ({ ...t }));
      const out = fn(orig, "") as Array<{ id: string }>;
      const ids = Array.isArray(out) ? out.map((t) => t.id).join(",") : "";
      const ok = ids === "3,2,4,1" && orig[0].id === "1";
      return { ok, details: ok ? "Ordem [3,2,4,1] sem mutar." : `Recebido [${ids}]` };
    });
  } else if (ticketCode === "TK-302") {
    runCase("Rejeita senha fraca ('abc')", () => {
      const out = fn("abc") as { valid?: boolean; score?: number; missing?: string[] };
      const ok = out?.valid === false && out?.score === 0 && out?.missing?.length === 4;
      return { ok, details: ok ? "Score 0 e 4 regras faltantes." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Calcula score parcial ('DevLearn9')", () => {
      const out = fn("DevLearn9") as { valid?: boolean; score?: number; missing?: string[] };
      const ok = out?.valid === false && out?.score === 3 && out?.missing?.length === 1 && out?.missing[0] === "symbol";
      return { ok, details: ok ? "Score 3, faltando apenas 'symbol'." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Aprova senha forte ('DevLearn#9')", () => {
      const out = fn("DevLearn#9") as { valid?: boolean; score?: number; missing?: string[] };
      const ok = out?.valid === true && out?.score === 4 && out?.missing?.length === 0;
      return { ok, details: ok ? "Senha forte aprovada (4/4)." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-101") {
    runCase("Aprova média >= 7 ([8, 7, 9])", () => {
      const out = fn([8, 7, 9]);
      return { ok: out === "APROVADO", details: out === "APROVADO" ? "Média 8 -> APROVADO." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Recuperação para média entre 5 e 6.9 ([6, 5, 6])", () => {
      const out = fn([6, 5, 6]);
      return { ok: out === "RECUPERACAO", details: out === "RECUPERACAO" ? "Média 5.6 -> RECUPERACAO." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Reprova média < 5 ou vazia ([4, 3])", () => {
      const a = fn([4, 3]);
      const b = fn([]);
      const ok = a === "REPROVADO" && b === "REPROVADO";
      return { ok, details: ok ? "REPROVADO corretamente." : `Recebido ${JSON.stringify(a)} e ${JSON.stringify(b)}` };
    });
  } else if (ticketCode === "LG-102") {
    runCase("Soma apenas os pares de [1, 2, 3, 4, 6]", () => {
      const out = fn([1, 2, 3, 4, 6]);
      return { ok: out === 12, details: out === 12 ? "2 + 4 + 6 = 12." : `Esperado 12, recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna 0 quando só há ímpares ([1, 3, 5])", () => {
      const out = fn([1, 3, 5]);
      return { ok: out === 0, details: out === 0 ? "0 retornado." : `Esperado 0, recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-201") {
    runCase("Decompõe R$ 185 no mínimo de cédulas", () => {
      const out = fn(185) as Record<string, number>;
      const ok = out?.[100] === 1 && out?.[50] === 1 && out?.[20] === 1 && out?.[10] === 1 && out?.[5] === 1 && Object.keys(out || {}).length === 5;
      return { ok, details: ok ? "{100:1, 50:1, 20:1, 10:1, 5:1}." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Decompõe R$ 40 em duas notas de 20", () => {
      const out = fn(40) as Record<string, number>;
      const ok = out?.[20] === 2 && Object.keys(out || {}).length === 1;
      return { ok, details: ok ? "{20:2}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-202") {
    runCase("Reconhece frase palíndroma ('Ame a ema')", () => {
      const out = fn("Ame a ema");
      return { ok: out === true, details: out === true ? "true." : `Esperado true, recebido ${JSON.stringify(out)}` };
    });
    runCase("Rejeita não-palíndromo ('DevLearn')", () => {
      const out = fn("DevLearn");
      return { ok: out === false, details: out === false ? "false." : `Esperado false, recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-301") {
    runCase("Encontra duplicados únicos ordenados em [4, 2, 7, 2, 4, 4, 1]", () => {
      const out = fn([4, 2, 7, 2, 4, 4, 1]);
      const ok = JSON.stringify(out) === JSON.stringify([2, 4]);
      return { ok, details: ok ? "[2, 4]." : `Esperado [2, 4], recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna [] quando não há duplicados", () => {
      const out = fn([1, 2, 3]);
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "[]." : `Esperado [], recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "LG-302") {
    runCase("Valida expressão balanceada '({[a+b]})'", () => {
      const out = fn("({[a+b]})");
      return { ok: out === true, details: out === true ? "true." : `Esperado true, recebido ${JSON.stringify(out)}` };
    });
    runCase("Rejeita fechamento cruzado '([)]'", () => {
      const out = fn("([)]");
      return { ok: out === false, details: out === false ? "false." : `Esperado false, recebido ${JSON.stringify(out)}` };
    });
    runCase("Rejeita parênteses sobrando '(('", () => {
      const out = fn("((");
      return { ok: out === false, details: out === false ? "false." : `Esperado false, recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-101") {
    runCase("Formata '  Ana Maria Silva  ' -> 'ana.silva@devlearn.com'", () => {
      const out = fn("  Ana Maria Silva  ");
      return { ok: out === "ana.silva@devlearn.com", details: out === "ana.silva@devlearn.com" ? "ana.silva@devlearn.com." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Funciona com nome único ('Miguel')", () => {
      const out = fn("Miguel");
      return { ok: out === "miguel@devlearn.com", details: out === "miguel@devlearn.com" ? "miguel@devlearn.com." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-102") {
    runCase("Filtra temperaturas >= 30 em [22, 30, 35, 28, 41]", () => {
      const out = fn([22, 30, 35, 28, 41], 30);
      const ok = JSON.stringify(out) === JSON.stringify([30, 35, 41]);
      return { ok, details: ok ? "[30, 35, 41]." : `Esperado [30, 35, 41], recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna [] se nenhuma atingir o limite", () => {
      const out = fn([18, 20], 25);
      const ok = Array.isArray(out) && out.length === 0;
      return { ok, details: ok ? "[]." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-201") {
    runCase("Agrupa vendas por categoria corretamente", () => {
      const vendas = [
        { categoria: "tech", valor: 100 },
        { categoria: "livros", valor: 45 },
        { categoria: "tech", valor: 50 },
      ];
      const out = fn(vendas) as Record<string, number>;
      const ok = out?.tech === 150 && out?.livros === 45 && Object.keys(out || {}).length === 2;
      return { ok, details: ok ? "{'tech': 150, 'livros': 45}." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna {} para lista vazia", () => {
      const out = fn([]) as Record<string, number>;
      const ok = out && typeof out === "object" && Object.keys(out).length === 0;
      return { ok, details: ok ? "{}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-202") {
    runCase("Calcula média, máximo e mínimo de [120, 80, 100]", () => {
      const out = fn([120, 80, 100]) as { media?: number; maximo?: number; minimo?: number };
      const ok = out?.media === 100 && out?.maximo === 120 && out?.minimo === 80;
      return { ok, details: ok ? "media 100, max 120, min 80." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Arredonda média para 1 casa ([10, 10, 11])", () => {
      const out = fn([10, 10, 11]) as { media?: number; maximo?: number; minimo?: number };
      const ok = out?.media === 10.3 && out?.maximo === 11 && out?.minimo === 10;
      return { ok, details: ok ? "media 10.3." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Trata lista vazia sem erro", () => {
      const out = fn([]) as { media?: number; maximo?: number; minimo?: number };
      const ok = out?.media === 0 && out?.maximo === 0 && out?.minimo === 0;
      return { ok, details: ok ? "{media:0, maximo:0, minimo:0}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-301") {
    runCase("Conta palavras ignorando maiúsculas e espaços extras", () => {
      const out = fn("  Erro   timeout ERRO api  ") as Record<string, number>;
      const ok = out?.erro === 2 && out?.timeout === 1 && out?.api === 1 && Object.keys(out || {}).length === 3;
      return { ok, details: ok ? "{'erro': 2, 'timeout': 1, 'api': 1}." : `Recebido ${JSON.stringify(out)}` };
    });
    runCase("Retorna {} para string vazia", () => {
      const out = fn("   ") as Record<string, number>;
      const ok = out && typeof out === "object" && Object.keys(out).length === 0;
      return { ok, details: ok ? "{}." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "PY-302") {
    runCase("Normaliza, remove inválidos, deduplica e ordena", () => {
      const out = fn(["  Bia@Dev.com ", "invalido", "ana@dev.com", "bia@dev.com", "@"]) as string[];
      const ok = JSON.stringify(out) === JSON.stringify(["ana@dev.com", "bia@dev.com"]);
      return { ok, details: ok ? "['ana@dev.com', 'bia@dev.com']." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "WEB-101") {
    runCase("Junta classes válidas ignorando falsy", () => {
      const out = fn([" btn ", null, false, "", "btn-primary", undefined]);
      return { ok: out === "btn btn-primary", details: `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "WEB-201") {
    runCase("border-box mantém 200px e content-box soma 236px", () => {
      const a = fn(200, 16, 2, "border-box");
      const b = fn(200, 16, 2, "content-box");
      const ok = a === 200 && b === 236;
      return { ok, details: ok ? "border-box: 200, content-box: 236." : `Recebido ${a} e ${b}` };
    });
  } else if (ticketCode === "WEB-301") {
    runCase("Breakpoints Mobile-First (375, 768, 1100, 1440)", () => {
      const out = [fn(375), fn(768), fn(1100), fn(1440)];
      const ok = JSON.stringify(out) === JSON.stringify([1, 2, 3, 4]);
      return { ok, details: ok ? "[1, 2, 3, 4]." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "GIT-101") {
    runCase("Valida Conventional Commits", () => {
      const ok = fn("feat: adiciona login") === true && fn("ajustes") === false && fn("fix: ab") === false;
      return { ok, details: ok ? "Validação exata." : "Verifique os prefixos e tamanho mínimo." };
    });
  } else if (ticketCode === "GIT-201") {
    runCase("Gera 'feat/add-login-page'", () => {
      const out = fn("feat", "  Add Login Page!! ");
      return { ok: out === "feat/add-login-page", details: `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "GIT-301") {
    runCase("Detecta marcadores <<<<<<< e ignora código limpo", () => {
      const a = fn("const x = 1;\n<<<<<<< HEAD\nconst y = 2;");
      const b = fn("if (a === b) return true;");
      const ok = a === true && b === false;
      return { ok, details: ok ? "Detectado corretamente." : `Recebido ${a} e ${b}` };
    });
  } else if (ticketCode === "SQL-101") {
    runCase("WHERE !isBanned ORDER BY xp DESC LIMIT 2", () => {
      const rows = [
        { username: "ana", xp: 120, isBanned: false },
        { username: "bot", xp: 999, isBanned: true },
        { username: "leo", xp: 300, isBanned: false },
        { username: "bia", xp: 200, isBanned: false },
      ];
      const out = fn(rows, 2);
      const ok = JSON.stringify(out) === JSON.stringify(["leo", "bia"]);
      return { ok, details: ok ? "['leo', 'bia']." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "SQL-201") {
    runCase("GROUP BY + SUM + HAVING >= 500", () => {
      const out = fn([{ category: "tech", amount: 600 }, { category: "livros", amount: 80 }, { category: "tech", amount: 450 }], 500) as Record<string, number>;
      const ok = out?.tech === 1050 && Object.keys(out || {}).length === 1;
      return { ok, details: ok ? "{ tech: 1050 }." : `Recebido ${JSON.stringify(out)}` };
    });
  } else if (ticketCode === "SQL-301") {
    runCase("LEFT JOIN preserva usuários com 0 pedidos", () => {
      const out = fn([{ id: "u1", username: "miguel" }, { id: "u2", username: "vitor" }], [{ id: "o1", userId: "u1" }, { id: "o2", userId: "u1" }]);
      const ok = JSON.stringify(out) === JSON.stringify([{ username: "miguel", orderCount: 2 }, { username: "vitor", orderCount: 0 }]);
      return { ok, details: ok ? "LEFT JOIN perfeito." : `Recebido ${JSON.stringify(out)}` };
    });
  }

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    compileError: null,
    results,
  };
}
