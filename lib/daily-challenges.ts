import crypto from "node:crypto";
import { getBrazilDateKey } from "@/lib/streak";

export interface DailyBugChallenge {
  id: string;
  title: string;
  language: "javascript" | "python" | "pseudocode";
  difficulty: "JUNIOR" | "PLENO" | "SENIOR";
  category: string;
  prompt: string;
  code: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type PublicDailyBugChallenge = Omit<
  DailyBugChallenge,
  "correctIndex" | "explanation"
>;

export const DAILY_CHALLENGE_XP = 35;

export const DAILY_BUG_CHALLENGES: DailyBugChallenge[] = [
  {
    id: "bug-01",
    title: "Ordenação traidora de preços",
    language: "javascript",
    difficulty: "JUNIOR",
    category: "JavaScript • Arrays",
    prompt: "O carrinho tentou ordenar os preços do menor para o maior, mas algo saiu errado. O que será impresso?",
    code: `const precos = [100, 20, 5, 30];
precos.sort();
console.log(precos[0], precos[1]);`,
    options: ["5 20", "100 20", "20 30", "100 5"],
    correctIndex: 1,
    explanation:
      "Em JavaScript, Array.prototype.sort() sem função comparadora converte os itens para string e ordena em ordem lexicográfica: ['100', '20', '30', '5']. Para números, use precos.sort((a, b) => a - b).",
  },
  {
    id: "bug-02",
    title: "Lista fantasma no Python",
    language: "python",
    difficulty: "PLENO",
    category: "Python • Funções",
    prompt: "Qual será a saída desse código em Python ao chamar adicionar_tag duas vezes?",
    code: `def adicionar_tag(tag, lista=[]):
    lista.append(tag)
    return lista

a = adicionar_tag("bug")
b = adicionar_tag("fix")
print(len(b))`,
    options: ["1", "2", "0", "Erro de execução (TypeError)"],
    correctIndex: 1,
    explanation:
      "Valores padrão mutáveis (como lista=[]) são criados UMA única vez quando a função é definida em Python, sendo compartilhados entre todas as chamadas! O jeito seguro é usar lista=None e criar [] dentro da função.",
  },
  {
    id: "bug-03",
    title: "O clássico bug do desconto zero",
    language: "javascript",
    difficulty: "JUNIOR",
    category: "JavaScript • Operadores",
    prompt: "O usuário aplicou um cupom que define frete = 0 (frete grátis), mas o sistema cobrou 25. Por quê?",
    code: `function calcularFrete(freteCustom) {
  return freteCustom || 25;
}
console.log(calcularFrete(0));`,
    options: [
      "Porque 0 é considerado falsy pelo operador ||; deveria usar ??",
      "Porque freteCustom não foi declarado com let",
      "Porque JavaScript não aceita 0 como argumento",
      "Porque return ignora números inteiros",
    ],
    correctIndex: 0,
    explanation:
      "O operador || cai no fallback para qualquer valor falsy (0, '', false, null, undefined). Para aceitar 0 e só cair no padrão em null/undefined, use o Nullish Coalescing (freteCustom ?? 25).",
  },
  {
    id: "bug-04",
    title: "Loop que nunca termina direito",
    language: "pseudocode",
    difficulty: "JUNIOR",
    category: "Lógica • Laços",
    prompt: "Um dev escreveu o algoritmo abaixo para somar de 1 até 5, mas esqueceu um detalhe crítico. O que acontece?",
    code: `soma = 0
i = 1
enquanto i <= 5 faça:
    soma = soma + i
fim enquanto
escreva(soma)`,
    options: [
      "Imprime 15 corretamente",
      "Imprime 5 e encerra",
      "Entra em loop infinito porque i nunca é incrementado",
      "Imprime 0 porque i começa em 1",
    ],
    correctIndex: 2,
    explanation:
      "Sem atualizar a variável de controle (i = i + 1) dentro do laço, a condição i <= 5 permanece verdadeira para sempre, travando o programa em um loop infinito.",
  },
  {
    id: "bug-05",
    title: "Divisão inteira disfarçada",
    language: "python",
    difficulty: "JUNIOR",
    category: "Python • Operadores",
    prompt: "Qual é exatamente a saída do script Python abaixo?",
    code: `total = 7
grupos = 2
print(total / grupos, total // grupos)`,
    options: ["3 3", "3.5 3", "3.5 4", "3 3.5"],
    correctIndex: 1,
    explanation:
      "Em Python 3, / sempre realiza divisão decimal (float → 3.5), enquanto // realiza divisão inteira descartando a parte fracionária (floor division → 3).",
  },
  {
    id: "bug-06",
    title: "Referência compartilhada no carrinho",
    language: "javascript",
    difficulty: "PLENO",
    category: "JavaScript • Imutabilidade",
    prompt: "O código tenta clonar o carrinho antes de adicionar um brinde, mas acabou alterando o original. O que imprime?",
    code: `const original = ["teclado", "mouse"];
const copia = original;
copia.push("mousepad");
console.log(original.length);`,
    options: ["2", "3", "undefined", "1"],
    correctIndex: 1,
    explanation:
      "Atribuir um array a outra variável copia apenas a REFERÊNCIA na memória, não os elementos. Para clonar sem mutar o original, use const copia = [...original].",
  },
  {
    id: "bug-07",
    title: "A pegadinha do NaN",
    language: "javascript",
    difficulty: "PLENO",
    category: "JavaScript • Tipos",
    prompt: "Um sistema de notas tentou checar se a conversão falhou usando === NaN. Qual será o resultado?",
    code: `const nota = Number("dez");
if (nota === NaN) {
  console.log("inválida");
} else {
  console.log("aceita");
}`,
    options: [
      "Imprime 'inválida'",
      "Imprime 'aceita' (porque NaN === NaN é false!)",
      "Imprime 'NaN'",
      "Lança ReferenceError",
    ],
    correctIndex: 1,
    explanation:
      "Pelo padrão IEEE 754, NaN é o único valor que NÃO é igual a si mesmo (NaN === NaN é sempre false). Para testar, use Number.isNaN(nota).",
  },
  {
    id: "bug-08",
    title: "Slicing que corta antes da hora",
    language: "python",
    difficulty: "JUNIOR",
    category: "Python • Strings",
    prompt: "O que o fatiamento (slice) abaixo imprime em Python?",
    code: `codigo = "DEVLEARN"
print(codigo[0:3])`,
    options: ["DEVL", "DEV", "EVL", "DE"],
    correctIndex: 1,
    explanation:
      "No slicing inicio:fim do Python, o índice inicial (0) é incluído e o índice final (3) é EXCLUÍDO — portanto pega os índices 0, 1 e 2: 'DEV'.",
  },
  {
    id: "bug-09",
    title: "Condição impossível no filtro de idade",
    language: "pseudocode",
    difficulty: "JUNIOR",
    category: "Lógica • Operadores Lógicos",
    prompt: "O dev queria barrar menores de 18 OU maiores de 65, mas usou E (AND). O que ocorre para idade = 15?",
    code: `se idade < 18 E idade > 65 então:
    escreva("bloqueado")
senão:
    escreva("liberado")`,
    options: [
      "Imprime 'bloqueado'",
      "Imprime 'liberado' (nenhum número é < 18 e > 65 ao mesmo tempo)",
      "Gera erro de sintaxe",
      "Imprime ambos",
    ],
    correctIndex: 1,
    explanation:
      "É matematicamente impossível um número ser menor que 18 E maior que 65 simultaneamente, então a condição é sempre falsa. O operador correto aqui é OU (OR).",
  },
  {
    id: "bug-10",
    title: "Soma que virou concatenação",
    language: "javascript",
    difficulty: "JUNIOR",
    category: "JavaScript • Coerção",
    prompt: "Um campo de formulário retornou '10' como texto. O que o console vai mostrar?",
    code: `const qtd = "10";
const bonus = 5;
console.log(qtd + bonus);`,
    options: ["15", "'105'", "NaN", "Erro de tipo"],
    correctIndex: 1,
    explanation:
      "Quando um dos lados do operador + é uma string, o JavaScript converte o outro lado para string e concatena: '10' + '5' = '105'. Converta com Number(qtd) antes de somar!",
  },
  {
    id: "bug-11",
    title: "Chave ausente derrubando a API",
    language: "python",
    difficulty: "JUNIOR",
    category: "Python • Dicionários",
    prompt: "Como evitar que o código abaixo quebre com KeyError quando 'plano' não existir no dicionário?",
    code: `usuario = {"nome": "Bia"}
plano = usuario["plano"] # <- KeyError!`,
    options: [
      'usuario.get("plano", "free")',
      'usuario.find("plano")',
      'usuario.has("plano")',
      'usuario.pop("plano")',
    ],
    correctIndex: 0,
    explanation:
      'O método dict.get(chave, padrao) retorna o valor padrão ("free") com segurança quando a chave não existe, sem lançar KeyError.',
  },
  {
    id: "bug-12",
    title: "Promise esquecida sem await",
    language: "javascript",
    difficulty: "PLENO",
    category: "JavaScript • Async/Await",
    prompt: "A função buscarPreco é async e retorna 99. O que o código abaixo realmente imprime?",
    code: `async function buscarPreco() {
  return 99;
}
const valor = buscarPreco();
console.log(typeof valor);`,
    options: ["'number'", "'object' (é uma Promise pendente/resolvida)", "'undefined'", "'function'"],
    correctIndex: 1,
    explanation:
      "Toda função async retorna uma Promise. Sem usar await (ou .then), valor guarda o objeto Promise em si (typeof === 'object'), não o número 99!",
  },
  {
    id: "bug-13",
    title: "Erro de Off-by-One no último item",
    language: "javascript",
    difficulty: "JUNIOR",
    category: "JavaScript • Loops",
    prompt: "O loop deveria imprimir todos os 3 nomes, mas imprimiu um 'undefined' no final. Por quê?",
    code: `const devs = ["Ana", "Leo", "Bia"];
for (let i = 0; i <= devs.length; i++) {
  console.log(devs[i]);
}`,
    options: [
      "Porque arrays começam no índice 1",
      "Porque usou <= em vez de < (índice 3 não existe)",
      "Porque faltou break no final",
      "Porque devs é const",
    ],
    correctIndex: 1,
    explanation:
      "Um array de tamanho 3 tem índices 0, 1 e 2. Usar i <= devs.length faz o loop acessar devs[3], que é undefined — clássico erro off-by-one!",
  },
  {
    id: "bug-14",
    title: "Cópia rasa em lista de Python",
    language: "python",
    difficulty: "PLENO",
    category: "Python • Listas",
    prompt: "Qual será o valor impresso por print(a[0]) após a execução?",
    code: `a = [10, 20, 30]
b = a
b[0] = 99
print(a[0])`,
    options: ["10", "99", "0", "Erro de imutabilidade"],
    correctIndex: 1,
    explanation:
      "Em Python, b = a faz ambas as variáveis apontarem para a mesma lista em memória. Alterar b[0] também altera a[0]. Para copiar, use b = a.copy() ou b = a[:].",
  },
  {
    id: "bug-15",
    title: "Precisão flutuante no caixa",
    language: "javascript",
    difficulty: "SENIOR",
    category: "JavaScript • Números",
    prompt: "No caixa de um e-commerce, 0.1 + 0.2 === 0.3 falhou em produção! Qual é a causa real?",
    code: `const total = 0.1 + 0.2;
console.log(total === 0.3);`,
    options: [
      "Bug exclusivo do navegador Chrome",
      "Representação binária IEEE 754 gera 0.30000000000000004; dinheiro deve ser calculado em centavos (inteiros)",
      "O operador === não funciona com decimais",
      "A soma de floats sempre arredonda para baixo",
    ],
    correctIndex: 1,
    explanation:
      "Números decimais como 0.1 e 0.2 não têm representação exata em binário (IEEE 754). Em sistemas financeiros, trabalhe sempre com inteiros em centavos (10 + 20 === 30)!",
  },
  {
    id: "bug-16",
    title: "Return invisível no map()",
    language: "javascript",
    difficulty: "JUNIOR",
    category: "JavaScript • Arrow Functions",
    prompt: "O dev tentou dobrar os números com .map(), mas recebeu [undefined, undefined]. Qual foi o erro?",
    code: `const nums = [2, 4];
const dobro = nums.map((n) => {
  n * 2;
});
console.log(dobro);`,
    options: [
      "Faltou a palavra return dentro das chaves { }",
      "map() não aceita arrow functions",
      "Multiplicação exige parênteses",
      "nums precisava ter pelo menos 3 itens",
    ],
    correctIndex: 0,
    explanation:
      "Em arrow functions com chaves { }, o retorno NÃO é implícito — é obrigatório escrever return n * 2; (ou remover as chaves: nums.map((n) => n * 2)).",
  },
  {
    id: "bug-17",
    title: "Ordem dos if/elif invertida",
    language: "python",
    difficulty: "JUNIOR",
    category: "Python • Condicionais",
    prompt: "Para nota = 95, o sistema imprimiu 'Bom' em vez de 'Excelente'. Por quê?",
    code: `nota = 95
if nota >= 70:
    print("Bom")
elif nota >= 90:
    print("Excelente")`,
    options: [
      "Porque 95 já satisfaz nota >= 70 no primeiro if e o elif nunca é testado",
      "Porque elif não aceita >=",
      "Porque 95 é tratado como texto",
      "Porque faltou else no final",
    ],
    correctIndex: 0,
    explanation:
      "Em cadeias if/elif, a primeira condição verdadeira vence e encerra o bloco. Condições mais restritivas (nota >= 90) devem sempre vir ANTES das mais amplas (nota >= 70)!",
  },
  {
    id: "bug-18",
    title: "Shadowing de variável em escopo interno",
    language: "javascript",
    difficulty: "PLENO",
    category: "JavaScript • Escopo",
    prompt: "Qual valor será impresso no console ao final da execução?",
    code: `let status = "pendente";
if (true) {
  let status = "aprovado";
}
console.log(status);`,
    options: ["'aprovado'", "'pendente'", "undefined", "SyntaxError"],
    correctIndex: 1,
    explanation:
      "A segunda declaração `let status` cria uma NOVA variável local ao bloco if (shadowing), sem alterar a variável `status` de fora. Para atualizar a externa, remova o `let` de dentro do if.",
  },
  {
    id: "bug-19",
    title: "Precedência de operadores na média",
    language: "pseudocode",
    difficulty: "JUNIOR",
    category: "Lógica • Aritmética",
    prompt: "Um aluno tirou 8 e 6, mas o sistema calculou média 11! Onde está o bug?",
    code: `n1 = 8
n2 = 6
media = n1 + n2 / 2
escreva(media)`,
    options: [
      "A divisão acontece antes da soma: 8 + (6 / 2) = 11; faltam parênteses (n1 + n2) / 2",
      "O operador / soma em vez de dividir",
      "n1 e n2 deveriam ser invertidos",
      "Faltou declarar media como float",
    ],
    correctIndex: 0,
    explanation:
      "Divisão tem precedência maior que adição. Sem parênteses, o computador calcula 6 / 2 = 3 e depois 8 + 3 = 11. Sempre use (n1 + n2) / 2!",
  },
  {
    id: "bug-20",
    title: "Remover item durante iteração em Python",
    language: "python",
    difficulty: "SENIOR",
    category: "Python • Listas",
    prompt: "Por que modificar uma lista com .remove() enquanto percorre ela com `for x in lista:` costuma pular elementos?",
    code: `nums = [2, 4, 6, 7]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums) # Imprime [4, 7]!`,
    options: [
      "Remover desloca os próximos itens para a esquerda enquanto o índice do loop continua avançando",
      "Python só remove números ímpares dentro de for",
      "remove() só funciona uma vez por lista",
      "O operador % está invertido",
    ],
    correctIndex: 0,
    explanation:
      "Quando o 2 (índice 0) é removido, o 4 desliza para o índice 0, mas o iterador avança para o índice 1 (que agora é o 6), pulando o 4! Prefira list comprehension: [n for n in nums if n % 2 != 0].",
  },
  {
    id: "bug-21",
    title: "Short-circuit que salva de crash",
    language: "javascript",
    difficulty: "PLENO",
    category: "JavaScript • Segurança",
    prompt: "Se `user` for `null`, qual das expressões abaixo NÃO lança TypeError?",
    code: `const user = null;
// Queremos ler user.name com segurança`,
    options: [
      "user.name || 'Visitante'",
      "user?.name ?? 'Visitante'",
      "user['name'] ?? 'Visitante'",
      "String(user.name)",
    ],
    correctIndex: 1,
    explanation:
      "O Optional Chaining (`user?.name`) interrompe o acesso com segurança retornando undefined quando user é null/undefined, e o `??` aplica o fallback 'Visitante' sem lançar TypeError.",
  },
];

function getDailyChallengeSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim() || process.env.SESSION_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET precisa estar configurado em produção.");
  }
  return "devlearn-local-dev-daily-bug-secret";
}

export function getTodayDateKey(now = new Date()): string {
  return getBrazilDateKey(now);
}

export function getDailyChallengeForDate(dateKey: string): DailyBugChallenge {
  // Hash determinístico estável para a data YYYY-MM-DD (mesmo desafio para todos no dia)
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const index = hash % DAILY_BUG_CHALLENGES.length;
  return DAILY_BUG_CHALLENGES[index] ?? DAILY_BUG_CHALLENGES[0];
}

export function toPublicDailyChallenge(
  challenge: DailyBugChallenge
): PublicDailyBugChallenge {
  return {
    id: challenge.id,
    title: challenge.title,
    language: challenge.language,
    difficulty: challenge.difficulty,
    category: challenge.category,
    prompt: challenge.prompt,
    code: challenge.code,
    options: challenge.options,
  };
}

/**
 * Emite um token HMAC-SHA256 atrelando (userId, dateKey, challengeId, startedAt)
 * para medir o tempo real no servidor sem permitir que o cliente forje `timeMs = 1`.
 */
export function signDailyStartToken(params: {
  userId: string;
  dateKey: string;
  challengeId: string;
  startedAt?: number;
}): string {
  const startedAt = params.startedAt ?? Date.now();
  const payload = `${params.userId}|${params.dateKey}|${params.challengeId}|${startedAt}`;
  const sig = crypto
    .createHmac("sha256", getDailyChallengeSecret())
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}|${sig}`, "utf8").toString("base64url");
}

export function verifyDailyStartToken(params: {
  token: string;
  userId: string;
  dateKey: string;
  challengeId: string;
}): { valid: boolean; startedAt: number | null } {
  try {
    const decoded = Buffer.from(params.token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 5) return { valid: false, startedAt: null };

    const [userId, dateKey, challengeId, startedAtStr, sig] = parts;
    if (
      userId !== params.userId ||
      dateKey !== params.dateKey ||
      challengeId !== params.challengeId
    ) {
      return { valid: false, startedAt: null };
    }

    const startedAt = Number(startedAtStr);
    if (!Number.isFinite(startedAt) || startedAt <= 0) {
      return { valid: false, startedAt: null };
    }

    const payload = `${userId}|${dateKey}|${challengeId}|${startedAt}`;
    const expectedSig = crypto
      .createHmac("sha256", getDailyChallengeSecret())
      .update(payload)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, startedAt: null };
    }

    return { valid: true, startedAt };
  } catch {
    return { valid: false, startedAt: null };
  }
}
