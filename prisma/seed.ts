import { Difficulty, Role } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { serializeLessonContent, type LessonContentPayload } from "../lib/lesson-content";
import { OFFICIAL_TRACKS } from "./official-tracks";

interface SeedLesson {
  title: string;
  order: number;
  xpReward: number;
  difficulty: Difficulty;
  payload: LessonContentPayload;
}

interface SeedModule {
  title: string;
  description: string;
  order: number;
  lessons: SeedLesson[];
}

const JS_FUNDAMENTALS_MODULES: SeedModule[] = [
  {
    title: "Módulo 1: Variáveis, Tipos e Operadores",
    description: "Domine declarações modernas, tipos primitivos e comparações seguras em JavaScript.",
    order: 1,
    lessons: [
      {
        title: "let, const e var na prática",
        order: 1,
        xpReward: 15,
        difficulty: Difficulty.EASY,
        payload: {
          version: 1,
          theory: {
            summary:
              "No JavaScript moderno (ES6+), preferimos const e let em vez de var porque ambos respeitam escopo de bloco e evitam bugs sutis de hoisting.",
            sections: [
              {
                heading: "Escopo de Bloco e Reatribuição",
                body: "Use const por padrão para referências que não serão reatribuídas. Use let quando o valor precisar mudar ao longo do tempo (como contadores). Evite var, pois possui escopo de função e pode vazar de blocos if/for.",
                code: {
                  language: "javascript",
                  snippet: `const plataforma = "DevLearn";
let pontuacao = 10;
pontuacao += 5; // permitido com let

if (true) {
  const escopoBloco = "só existe aqui dentro";
  console.log(escopoBloco);
}`,
                },
              },
              {
                heading: "const com Objetos e Arrays",
                body: "const impede a reatribuição da variável, mas propriedades internas de objetos e elementos de arrays ainda podem ser modificados.",
                code: {
                  language: "javascript",
                  snippet: `const dev = { nome: "Ana", xp: 100 };
dev.xp = 120; // válido!
// dev = { nome: "Outro" }; // TypeError!`,
                },
              },
            ],
            keyTakeaways: [
              "Prefira const sempre que a variável não precisar ser reatribuída.",
              "let e const possuem escopo de bloco ({ ... }).",
              "const protege a referência, não torna objetos profundamente imutáveis.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "O que acontece ao executar o código abaixo?",
            language: "javascript",
            codeTemplate: `const skills = ["JS", "TS"];
skills.push("React");
console.log(skills.length);`,
            options: [
              "Lança TypeError porque const impede qualquer alteração no array",
              "Imprime 3 no console",
              "Imprime 2 no console porque push é ignorado em const",
              "Imprime undefined",
            ],
            correctIndex: 1,
            explanation:
              "const impede reatribuir a variável skills para outro valor, mas métodos que mutam o conteúdo do array (como push) funcionam normalmente, resultando em length igual a 3.",
          },
        },
      },
      {
        title: "Tipos Primitivos e typeof",
        order: 2,
        xpReward: 15,
        difficulty: Difficulty.EASY,
        payload: {
          version: 1,
          theory: {
            summary:
              "JavaScript possui 7 tipos primitivos imutáveis: string, number, boolean, undefined, null, symbol e bigint.",
            sections: [
              {
                heading: "Inspecionando tipos com typeof",
                body: "O operador typeof retorna uma string indicando o tipo do operando. Uma peculiaridade histórica do JavaScript é que typeof null retorna 'object'.",
                code: {
                  language: "javascript",
                  snippet: `console.log(typeof "DevLearn");  // "string"
console.log(typeof 42);          // "number"
console.log(typeof true);        // "boolean"
console.log(typeof undefined);   // "undefined"
console.log(typeof null);        // "object" (legado histórico!)`,
                },
              },
              {
                heading: "undefined vs null",
                body: "undefined geralmente significa que uma variável foi declarada mas ainda não recebeu valor. Já null representa a ausência intencional de valor definida pelo desenvolvedor.",
              },
            ],
            keyTakeaways: [
              "Valores primitivos são copiados por valor e são imutáveis.",
              "typeof null === 'object' é um comportamento histórico da linguagem.",
              "Use valor === null para verificar explicitamente se algo é nulo.",
            ],
          },
          challenge: {
            type: "multiple-choice",
            prompt: "Qual é o retorno exato da expressão `typeof null` em JavaScript?",
            language: "javascript",
            codeTemplate: `const resultado = typeof null;`,
            options: ['"null"', '"undefined"', '"object"', '"boolean"'],
            correctIndex: 2,
            explanation:
              'Por uma decisão histórica na primeira implementação do JavaScript, `typeof null` retorna `"object"`. Para checar valores nulos com segurança, use `valor === null`.',
          },
        },
      },
      {
        title: "Igualdade Estrita (== vs ===)",
        order: 3,
        xpReward: 20,
        difficulty: Difficulty.EASY,
        payload: {
          version: 1,
          theory: {
            summary:
              "O operador === compara valor e tipo sem conversão implícita, evitando armadilhas comuns de coerção de tipos do operador ==.",
            sections: [
              {
                heading: "Por que preferir === e !==",
                body: "Com ==, o JavaScript tenta converter os operandos para o mesmo tipo antes de comparar. Isso pode gerar resultados surpreendentes como 0 == '0' ou '' == false sendo verdadeiros.",
                code: {
                  language: "javascript",
                  snippet: `console.log(5 == "5");   // true (converte string para number)
console.log(5 === "5");  // false (number !== string)
console.log(0 == false); // true
console.log(0 === false);// false`,
                },
              },
            ],
            keyTakeaways: [
              "Sempre utilize === e !== por padrão no seu código.",
              "Coerção implícita com == dificulta a leitura e introduz bugs silenciosos.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "Qual será a saída no console para a expressão abaixo?",
            language: "javascript",
            codeTemplate: `const a = "10" == 10;
const b = "10" === 10;
console.log(a, b);`,
            options: ["true true", "false false", "true false", "false true"],
            correctIndex: 2,
            explanation:
              '`"10" == 10` converte a string para número e retorna `true`. Já `"10" === 10` compara valor e tipo (string vs number) e retorna `false`.',
          },
        },
      },
    ],
  },
  {
    title: "Módulo 2: Controle de Fluxo e Funções",
    description: "Escreva lógica limpa com expressões condicionais, arrow functions e closures.",
    order: 2,
    lessons: [
      {
        title: "Condicionais e Operador Ternário",
        order: 1,
        xpReward: 20,
        difficulty: Difficulty.EASY,
        payload: {
          version: 1,
          theory: {
            summary:
              "Além de if/else, o operador ternário e o operador de coalescência nula (??) deixam atribuições condicionais muito mais legíveis.",
            sections: [
              {
                heading: "Operador Ternário",
                body: "Sintaxe: condicao ? valorSeVerdadeiro : valorSeFalso. Ideal para decisões simples e expressões dentro de JSX ou retornos curtos.",
                code: {
                  language: "javascript",
                  snippet: `const lives = 3;
const status = lives > 0 ? "Pode jogar" : "Sem vidas";

// Coalescência nula (??) só cai no fallback se for null ou undefined
const xpInicial = 0;
const xpExibido = xpInicial ?? 100; // 0 (não sobrescreve 0!)`,
                },
              },
            ],
            keyTakeaways: [
              "Evite aninhar múltiplos ternários — prefira if/else ou funções auxiliares.",
              "Use ?? quando 0 ou '' forem valores válidos que não devem cair no fallback.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "Qual valor será atribuído à constante `pontos`?",
            language: "javascript",
            codeTemplate: `const score = 0;
const pontos = score ?? 50;`,
            options: ["50", "0", "undefined", "null"],
            correctIndex: 1,
            explanation:
              "O operador ?? (nullish coalescing) só usa o valor da direita quando o lado esquerdo é `null` ou `undefined`. Como `0` é um valor definido, `pontos` recebe `0`.",
          },
        },
      },
      {
        title: "Funções e Arrow Functions",
        order: 2,
        xpReward: 25,
        difficulty: Difficulty.MEDIUM,
        payload: {
          version: 1,
          theory: {
            summary:
              "Arrow functions oferecem uma sintaxe concisa, retorno implícito em expressões de uma linha e herdam o `this` léxico do contexto externo.",
            sections: [
              {
                heading: "Sintaxe e Retorno Implícito",
                body: "Quando o corpo da arrow function é uma única expressão sem chaves, o retorno é implícito. Para retornar um objeto literalmente de forma implícita, envolva-o entre parênteses.",
                code: {
                  language: "javascript",
                  snippet: `// Função tradicional
function dobrar(n) {
  return n * 2;
}

// Arrow function com retorno implícito
const triplicar = (n) => n * 3;

// Retornando objeto literal
const criarDev = (nome) => ({ nome, nivel: 1 });`,
                },
              },
            ],
            keyTakeaways: [
              "Arrow functions são excelentes para callbacks (map, filter, event handlers).",
              "Para retornar um objeto sem usar `return`, envolva-o com parênteses: `() => ({ ... })`.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "Qual das opções retorna corretamente o objeto `{ id: 1, ativo: true }` usando retorno implícito?",
            language: "javascript",
            codeTemplate: `const criarUsuario = (id) => /* ??? */;`,
            options: [
              "const criarUsuario = (id) => { id, ativo: true };",
              "const criarUsuario = (id) => ({ id, ativo: true });",
              "const criarUsuario = (id) => [ id, ativo: true ];",
              "const criarUsuario = (id) => return { id, ativo: true };",
            ],
            correctIndex: 1,
            explanation:
              "Sem parênteses, `{ ... }` é interpretado como bloco de código da função. Envolver o objeto em `({ id, ativo: true })` indica retorno implícito do objeto literal.",
          },
        },
      },
      {
        title: "Escopo e Closures Essenciais",
        order: 3,
        xpReward: 30,
        difficulty: Difficulty.MEDIUM,
        payload: {
          version: 1,
          theory: {
            summary:
              "Uma closure acontece quando uma função 'lembra' e continua acessando variáveis do escopo léxico onde foi criada, mesmo após a função externa já ter terminado.",
            sections: [
              {
                heading: "Criando Estado Privado com Closures",
                body: "Closures são amplamente usadas para encapsulamento, factories, hooks do React e callbacks assíncronos.",
                code: {
                  language: "javascript",
                  snippet: `function criarContador() {
  let total = 0;

  return function incrementar() {
    total += 1;
    return total;
  };
}

const contar = criarContador();
console.log(contar()); // 1
console.log(contar()); // 2`,
                },
              },
            ],
            keyTakeaways: [
              "Cada chamada à função externa cria uma nova instância independente de closure.",
              "Closures permitem proteger variáveis internas sem expô-las no escopo global.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "O que será impresso no console ao executar o código abaixo?",
            language: "javascript",
            codeTemplate: `function criarMultiplicador(fator) {
  return (numero) => numero * fator;
}

const vezes3 = criarMultiplicador(3);
console.log(vezes3(4));`,
            options: ["7", "12", "NaN", "ReferenceError: fator is not defined"],
            correctIndex: 1,
            explanation:
              "A arrow function retornada forma uma closure que preserva o valor `fator = 3`. Ao chamar `vezes3(4)`, ela calcula `4 * 3 = 12`.",
          },
        },
      },
    ],
  },
  {
    title: "Módulo 3: Arrays, Objetos e Assincronicidade",
    description: "Manipule coleções de forma funcional e domine fluxos assíncronos modernos.",
    order: 3,
    lessons: [
      {
        title: "Transformando Dados com map, filter e reduce",
        order: 1,
        xpReward: 30,
        difficulty: Difficulty.MEDIUM,
        payload: {
          version: 1,
          theory: {
            summary:
              "Os métodos funcionais de Array permitem transformar, filtrar e agregar dados sem mutar o array original.",
            sections: [
              {
                heading: "Encadeamento Declarativo",
                body: "map transforma cada item mantendo o tamanho do array; filter seleciona itens que satisfazem uma condição; reduce acumula o array em um único valor.",
                code: {
                  language: "javascript",
                  snippet: `const licoes = [
  { titulo: "Variáveis", xp: 15, feita: true },
  { titulo: "Closures", xp: 30, feita: true },
  { titulo: "Promises", xp: 40, feita: false },
];

const xpConquistado = licoes
  .filter((l) => l.feita)
  .reduce((soma, l) => soma + l.xp, 0);

console.log(xpConquistado); // 45`,
                },
              },
            ],
            keyTakeaways: [
              "Sempre informe o valor inicial no reduce (ex: 0) para evitar erros com arrays vazios.",
              "map e filter retornam novos arrays, preservando imutabilidade.",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "Qual será o valor de `resultado` após a execução?",
            language: "javascript",
            codeTemplate: `const nums = [1, 2, 3, 4];
const resultado = nums
  .filter((n) => n % 2 === 0)
  .map((n) => n * 10);`,
            options: ["[10, 20, 30, 40]", "[20, 40]", "[2, 4]", "60"],
            correctIndex: 1,
            explanation:
              "`filter` seleciona apenas os números pares `[2, 4]`, e `map` multiplica cada elemento por 10, gerando `[20, 40]`.",
          },
        },
      },
      {
        title: "Desestruturação e Spread Operator",
        order: 2,
        xpReward: 30,
        difficulty: Difficulty.MEDIUM,
        payload: {
          version: 1,
          theory: {
            summary:
              "Desestruturação extrai propriedades de objetos e itens de arrays com elegância, enquanto o spread (`...`) clona e combina estruturas sem mutação.",
            sections: [
              {
                heading: "Atualizando Objetos Imutavelmente",
                body: "Muito comum em React e APIs modernas: você copia todas as propriedades existentes com `...objeto` e sobrescreve apenas os campos alterados.",
                code: {
                  language: "javascript",
                  snippet: `const usuario = { nome: "Carlos", xp: 200, streak: 4 };
const { nome, xp } = usuario;

const atualizado = {
  ...usuario,
  xp: xp + 30,
};`,
                },
              },
            ],
            keyTakeaways: [
              "Na cópia com spread, propriedades declaradas depois sobrescrevem as anteriores.",
              "O spread faz uma cópia rasa (shallow copy).",
            ],
          },
          challenge: {
            type: "code-fill",
            prompt: "Qual é o valor de `perfil.nivel` ao final da execução?",
            language: "javascript",
            codeTemplate: `const base = { nome: "Dev", nivel: 1 };
const perfil = { ...base, nivel: 5 };`,
            options: ["1", "5", "undefined", "Lança SyntaxError por chave duplicada"],
            correctIndex: 1,
            explanation:
              "Ao espalhar `...base` primeiro e definir `nivel: 5` em seguida, a propriedade posterior sobrescreve a anterior no novo objeto, resultando em `nivel: 5`.",
          },
        },
      },
      {
        title: "Promises e Async/Await",
        order: 3,
        xpReward: 40,
        difficulty: Difficulty.HARD,
        payload: {
          version: 1,
          theory: {
            summary:
              "Promises representam operações assíncronas futuras. Com async/await, escrevemos código assíncrono com leitura sequencial e tratamento de erros via try/catch.",
            sections: [
              {
                heading: "Paralelismo com Promise.all",
                body: "Quando duas requisições assíncronas não dependem uma da outra, usar `await` sequencialmente desperdiça tempo. `Promise.all` executa ambas em paralelo.",
                code: {
                  language: "javascript",
                  snippet: `async function carregarDashboard() {
  try {
    const [usuario, trilhas] = await Promise.all([
      fetch("/api/user").then((r) => r.json()),
      fetch("/api/tracks").then((r) => r.json()),
    ]);
    return { usuario, trilhas };
  } catch (erro) {
    console.error("Falha ao carregar dados:", erro);
  }
}`,
                },
              },
            ],
            keyTakeaways: [
              "Toda função marcada com `async` sempre retorna uma Promise.",
              "Use `Promise.all` para paralelizar tarefas independentes.",
              "Capture rejeições usando `try/catch` em funções `async`.",
            ],
          },
          challenge: {
            type: "multiple-choice",
            prompt:
              "Você precisa buscar `/api/perfil` e `/api/trilhas`, que são independentes entre si. Qual abordagem executa ambas em paralelo com melhor performance?",
            language: "javascript",
            codeTemplate: `// Objetivo: buscar perfil e trilhas simultaneamente`,
            options: [
              "Chamar `await fetch('/api/perfil')` e na linha seguinte `await fetch('/api/trilhas')`",
              "Usar `await Promise.all([fetch('/api/perfil'), fetch('/api/trilhas')])`",
              "Colocar os dois `fetch` dentro de um `for` síncrono sem `await`",
              "Usar `setTimeout` para esperar 2 segundos antes do segundo `fetch`",
            ],
            correctIndex: 1,
            explanation:
              "`Promise.all` dispara todas as Promises simultaneamente e aguarda todas concluírem em paralelo, reduzindo drasticamente a latência total.",
          },
        },
      },
    ],
  },
];

async function main() {
  console.log("🚀 Iniciando seed do banco de dados DevLearn...");

  // 1. Usuários iniciais (idempotente)
  const mainUser = await prisma.user.upsert({
    where: { email: "dev@plataforma.com" },
    update: {
      weeklyXp: 165,
      title: "Code Explorer",
      bio: "Construindo apps modernos com TypeScript, Next.js e IA.",
    },
    create: {
      email: "dev@plataforma.com",
      username: "devlearner",
      name: "Dev Explorer",
      title: "Code Explorer",
      bio: "Construindo apps modernos com TypeScript, Next.js e IA.",
      avatarColor: "emerald",
      avatarIcon: "code",
      role: Role.USER,
      xp: 120,
      weeklyXp: 165,
      streak: 3,
      lives: 5,
      maxLives: 5,
      lastLifeRest: new Date(),
    },
  });

  const anaUser = await prisma.user.upsert({
    where: { email: "ana@devlearn.com" },
    update: {
      weeklyXp: 240,
      title: "Frontend Ninja",
      avatarColor: "sky",
      avatarIcon: "sparkles",
    },
    create: {
      email: "ana@devlearn.com",
      username: "anacodes",
      name: "Ana Costa",
      title: "Frontend Ninja",
      bio: "Apaixonada por React, acessibilidade e animações fluidas.",
      avatarColor: "sky",
      avatarIcon: "sparkles",
      role: Role.USER,
      xp: 480,
      weeklyXp: 240,
      streak: 12,
      lives: 5,
      maxLives: 5,
    },
  });

  const carlosUser = await prisma.user.upsert({
    where: { email: "carlos@devlearn.com" },
    update: {
      weeklyXp: 360,
      title: "Backend Architect",
      avatarColor: "violet",
      avatarIcon: "terminal",
    },
    create: {
      email: "carlos@devlearn.com",
      username: "carlosdev",
      name: "Carlos Silva",
      title: "Backend Architect",
      bio: "PostgreSQL, APIs resilientes e sistemas distribuídos.",
      avatarColor: "violet",
      avatarIcon: "terminal",
      role: Role.ADMIN,
      xp: 890,
      weeklyXp: 360,
      streak: 21,
      lives: 5,
      maxLives: 5,
    },
  });

  const lucasUser = await prisma.user.upsert({
    where: { email: "lucas@devlearn.com" },
    update: {},
    create: {
      email: "lucas@devlearn.com",
      username: "lucasdev",
      name: "Lucas Ferreira",
      title: "Fullstack Builder",
      bio: "Focado em manter a ofensiva de 30 dias no DevLearn!",
      avatarColor: "amber",
      avatarIcon: "rocket",
      role: Role.USER,
      xp: 310,
      weeklyXp: 195,
      streak: 9,
      lives: 5,
      maxLives: 5,
    },
  });

  await prisma.user.upsert({
    where: { email: "mariana@devlearn.com" },
    update: {},
    create: {
      email: "mariana@devlearn.com",
      username: "marianapy",
      name: "Mariana Rocha",
      title: "AI Engineer",
      bio: "Python, análise de dados e LLMs aplicadas.",
      avatarColor: "rose",
      avatarIcon: "cpu",
      role: Role.USER,
      xp: 640,
      weeklyXp: 290,
      streak: 15,
      lives: 5,
      maxLives: 5,
    },
  });

  await prisma.user.upsert({
    where: { email: "rafael@devlearn.com" },
    update: {},
    create: {
      email: "rafael@devlearn.com",
      username: "rafaship",
      name: "Rafael Mendes",
      title: "Bug Hunter",
      bio: "Testes automatizados, Rust e performance web.",
      avatarColor: "cyan",
      avatarIcon: "shield",
      role: Role.USER,
      xp: 210,
      weeklyXp: 110,
      streak: 5,
      lives: 5,
      maxLives: 5,
    },
  });

  // Amizades iniciais para demonstrar a competição entre amigos
  const initialPairs: Array<[string, string]> = [
    [mainUser.id, anaUser.id],
    [mainUser.id, lucasUser.id],
  ];

  for (const [a, b] of initialPairs) {
    await prisma.friendship.upsert({
      where: { userId_friendId: { userId: a, friendId: b } },
      update: {},
      create: { userId: a, friendId: b },
    });
    await prisma.friendship.upsert({
      where: { userId_friendId: { userId: b, friendId: a } },
      update: {},
      create: { userId: b, friendId: a },
    });
  }

  console.log(`✅ Usuário principal garantido: ${mainUser.email} (${mainUser.username})`);

  // 2. Trilhas Oficiais Didáticas (Lógica de Programação, Python 3 Mundos e JavaScript Moderno)
  const allowedOfficialSlugs = [
    ...OFFICIAL_TRACKS.map((t) => t.slug),
    "fundamentos-de-javascript",
  ];

  // Remove trilhas oficiais antigas fora do catálogo inicial de 3 trilhas (preserva trilhas de IA)
  await prisma.track.deleteMany({
    where: {
      isAiGenerated: false,
      slug: { notIn: allowedOfficialSlugs },
    },
  });

  // 2a. Lógica de Programação e Python do Zero (Mundos 1, 2 e 3)
  for (const trackDef of OFFICIAL_TRACKS) {
    const existingTrack = await prisma.track.findUnique({
      where: { slug: trackDef.slug },
    });
    if (!existingTrack) {
      const created = await prisma.track.create({
        data: {
          title: trackDef.title,
          description: trackDef.description,
          slug: trackDef.slug,
          isAiGenerated: false,
          modules: {
            create: trackDef.modules.map((mod) => ({
              title: mod.title,
              description: mod.description,
              order: mod.order,
              lessons: {
                create: mod.lessons.map((lesson) => ({
                  title: lesson.title,
                  content: serializeLessonContent(lesson.payload),
                  order: lesson.order,
                  xpReward: lesson.xpReward,
                  difficulty: lesson.difficulty,
                })),
              },
            })),
          },
        },
        include: { modules: true },
      });
      console.log(`✅ Trilha oficial criada: ${created.title} (${created.modules.length} módulos)`);
    } else {
      console.log(`ℹ️ Trilha oficial já existe: ${existingTrack.title}`);
    }
  }

  // 2b. Trilha Oficial 3: Fundamentos de JavaScript
  const trackSlug = "fundamentos-de-javascript";
  let jsTrack = await prisma.track.findUnique({
    where: { slug: trackSlug },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!jsTrack) {
    jsTrack = await prisma.track.create({
      data: {
        title: "JavaScript Moderno Passo a Passo",
        description:
          "Construa uma base sólida em JavaScript moderno com exemplos práticos e teste de mesa: variáveis na memória, funções, arrays e async/await.",
        slug: trackSlug,
        isAiGenerated: false,
        modules: {
          create: JS_FUNDAMENTALS_MODULES.map((mod) => ({
            title: mod.title,
            description: mod.description,
            order: mod.order,
            lessons: {
              create: mod.lessons.map((lesson) => ({
                title: lesson.title,
                content: serializeLessonContent(lesson.payload),
                order: lesson.order,
                xpReward: lesson.xpReward,
                difficulty: lesson.difficulty,
              })),
            },
          })),
        },
      },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: { orderBy: { order: "asc" } },
          },
        },
      },
    });
    console.log(`✅ Trilha oficial criada: ${jsTrack.title} (${jsTrack.modules.length} módulos)`);
  } else {
    console.log(`ℹ️ Trilha oficial já existe: ${jsTrack.title}`);
  }

  // 3. Progresso inicial (marca apenas as 2 primeiras lições se o usuário ainda não tem progresso)
  const existingProgressCount = await prisma.userProgress.count({
    where: { userId: mainUser.id },
  });

  if (existingProgressCount === 0 && jsTrack.modules.length > 0) {
    const firstLessons = jsTrack.modules[0].lessons.slice(0, 2);
    for (const lesson of firstLessons) {
      await prisma.userProgress.upsert({
        where: {
          userId_lessonId: {
            userId: mainUser.id,
            lessonId: lesson.id,
          },
        },
        update: {},
        create: {
          userId: mainUser.id,
          lessonId: lesson.id,
          completed: true,
          completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      });
    }
    console.log(`✅ Progresso inicial criado (${firstLessons.length} lições concluídas).`);
  }

  // 4. Feed da Comunidade (Posts e Comentários iniciais)
  const existingPostsCount = await prisma.post.count();
  if (existingPostsCount === 0) {
    await prisma.post.create({
      data: {
        authorId: anaUser.id,
        content:
          "Dica rápida para quem está no Módulo 3 de JavaScript: sempre use `Promise.all` quando precisar disparar chamadas independentes em paralelo. Reduzi o tempo de carregamento do meu dashboard de 900ms para 240ms!",
        language: "typescript",
        codeSnippet: `async function fetchDashboardData(userId: string) {
  const [profile, tracks] = await Promise.all([
    fetch(\`/api/users/\${userId}\`).then((r) => r.json()),
    fetch("/api/tracks").then((r) => r.json()),
  ]);

  return { profile, tracks };
}`,
        comments: {
          create: [
            {
              authorId: carlosUser.id,
              content:
                "Excelente dica, Ana! E se alguma requisição puder falhar sem derrubar as outras, vale combinar com `Promise.allSettled`.",
            },
            {
              authorId: mainUser.id,
              content: "Acabei de aplicar isso no meu projeto aqui na DevLearn, funcionou perfeitamente!",
            },
          ],
        },
      },
    });

    await prisma.post.create({
      data: {
        authorId: carlosUser.id,
        content:
          "Alguém mais curte usar o operador de coalescência nula (`??`) no lugar do `||` quando trabalha com números que podem ser `0`? Salvou meu sistema de pontuação hoje.",
        language: "javascript",
        codeSnippet: `const score = 0;

// Com ||, 0 é falsy e vira 100 (bug!)
const errado = score || 100; // 100

// Com ??, apenas null ou undefined caem no fallback
const correto = score ?? 100; // 0`,
        comments: {
          create: [
            {
              authorId: anaUser.id,
              content: "Clássico! O mesmo vale para strings vazias `\"\"` em formulários.",
            },
          ],
        },
      },
    });

    await prisma.post.create({
      data: {
        authorId: mainUser.id,
        content:
          "Acabei de completar minhas primeiras lições na trilha de Fundamentos de JavaScript! Alguém recomenda uma boa trilha para gerar com a IA depois — Python ou SQL?",
        language: "python",
        codeSnippet: `# Próxima meta: análise de dados com Python
scores = [15, 20, 30, 40]
media = sum(scores) / len(scores)
print(f"Média de XP por lição: {media:.1f}")`,
      },
    });

    console.log("✅ Posts e comentários iniciais da comunidade criados.");
  }

  // 5. Grupos de Estudo iniciais
  const existingGroupsCount = await prisma.group.count();
  if (existingGroupsCount === 0) {
    const groupsData = [
      {
        name: "JavaScript & TypeScript",
        description: "Discussões diárias sobre ESNext, tipagem avançada, React e Next.js.",
        members: [mainUser.id, anaUser.id, carlosUser.id],
      },
      {
        name: "IA & Ciência de Dados",
        description: "Trilhas geradas com IA, Python, SQL e engenharia de prompts.",
        members: [anaUser.id, carlosUser.id],
      },
      {
        name: "Desafios de Algoritmos",
        description: "Estruturas de dados, complexidade e preparação para entrevistas técnicas.",
        members: [carlosUser.id],
      },
    ];

    for (const g of groupsData) {
      await prisma.group.create({
        data: {
          name: g.name,
          description: g.description,
          members: {
            create: g.members.map((userId) => ({ userId })),
          },
        },
      });
    }
    console.log("✅ Grupos de estudo iniciais criados.");
  }

  console.log("🎉 Seed finalizado com sucesso!");
}

main()
  .catch((error) => {
    console.error("❌ Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
