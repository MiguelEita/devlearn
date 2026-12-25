import { Difficulty } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { serializeLessonContent, type LessonContentPayload } from "../lib/lesson-content";
import { buildEnrichedLessonPayload } from "../lib/lesson-activities-catalog";
import { OFFICIAL_TRACKS } from "./official-tracks";
import { EXTRA_OFFICIAL_TRACKS } from "../lib/extra-official-tracks";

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
  console.log("🚀 Iniciando seed das trilhas oficiais DevLearn...");

  // 1. Trilhas Oficiais Didáticas (Lógica de Programação, Python 3 Mundos e JavaScript Moderno)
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
                  content: serializeLessonContent(
                    buildEnrichedLessonPayload(lesson.title, lesson.payload)
                  ),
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
                content: serializeLessonContent(
                  buildEnrichedLessonPayload(lesson.title, lesson.payload)
                ),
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

  // 2c. Novas Trilhas Oficiais (HTML & CSS, Git & GitHub, SQL & Banco de Dados)
  for (const extraTrack of EXTRA_OFFICIAL_TRACKS) {
    const existingExtra = await prisma.track.findUnique({
      where: { slug: extraTrack.slug },
      select: { id: true, title: true },
    });
    if (!existingExtra) {
      const created = await prisma.track.create({
        data: {
          title: extraTrack.title,
          description: extraTrack.description,
          slug: extraTrack.slug,
          isAiGenerated: false,
          modules: {
            create: extraTrack.modules.map((mod) => ({
              title: mod.title,
              description: mod.description,
              order: mod.order,
              lessons: {
                create: mod.lessons.map((lesson) => ({
                  title: lesson.title,
                  content: lesson.content,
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
      console.log(`ℹ️ Trilha oficial já existe: ${existingExtra.title}`);
    }
  }

  console.log("🎉 Seed das trilhas oficiais finalizado com sucesso!");
}

main()
  .catch((error) => {
    console.error("❌ Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
