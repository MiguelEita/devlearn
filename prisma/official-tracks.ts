import { Difficulty } from "@prisma/client";
import type { LessonContentPayload } from "../lib/lesson-content";

export interface SeedLessonDef {
  title: string;
  order: number;
  xpReward: number;
  difficulty: Difficulty;
  payload: LessonContentPayload;
}

export interface SeedModuleDef {
  title: string;
  description: string;
  order: number;
  lessons: SeedLessonDef[];
}

export interface SeedTrackDef {
  title: string;
  description: string;
  slug: string;
  modules: SeedModuleDef[];
}

export const OFFICIAL_TRACKS: SeedTrackDef[] = [
  // =========================================================================
  // TRILHA 1: LÓGICA DE PROGRAMAÇÃO & ALGORITMOS (Didática passo a passo)
  // =========================================================================
  {
    title: "Lógica de Programação & Algoritmos",
    description:
      "Aprenda a pensar como programador antes mesmo de decorar sintaxe: algoritmos, caixas de memória, teste de mesa, decisões e laços passo a passo.",
    slug: "logica-de-programacao",
    modules: [
      {
        title: "Módulo 1: Pensamento Computacional, Entrada e Saída",
        description:
          "Entenda como o computador executa instruções em sequência e transforma entradas em resultados.",
        order: 1,
        lessons: [
          {
            title: "O que é um Algoritmo? (Da Receita ao Código)",
            order: 1,
            xpReward: 15,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Um algoritmo não é nada assustador: é simplesmente uma sequência finita, clara e ordenada de passos para resolver um problema — igual atravessar a rua ou fazer um café.",
                sections: [
                  {
                    heading: "O tripé de todo programa: Entrada → Processamento → Saída",
                    body: "Pense em um liquidificador fazendo vitamina:\n• Entrada (Input): banana, leite e aveia.\n• Processamento: bater tudo por 30 segundos.\n• Saída (Output): a vitamina pronta no copo.\n\nNo computador funciona exatamente igual! E a ordem importa muito: você não pode beber o café antes de esquentar a água.",
                    code: {
                      language: "javascript",
                      snippet: `// Exemplo: calcular o dobro de um número
// 1. Entrada
const numero = 7;

// 2. Processamento
const dobro = numero * 2;

// 3. Saída
console.log("O dobro é:", dobro); // 14`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Algoritmo = sequência lógica, finita e sem ambiguidade de passos.",
                  "Todo programa transforma Entradas em Saídas através de Processamento.",
                  "O computador segue literalmente a ordem das linhas — ele não 'adivinha' sua intenção.",
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt:
                  "Imagine um algoritmo que calcula a média de duas notas de um aluno. Qual ordem de passos segue corretamente o modelo Entrada → Processamento → Saída?",
                options: [
                  "Mostrar a média na tela → Somar as notas → Ler nota 1 e nota 2",
                  "Ler nota 1 e nota 2 → Calcular (nota1 + nota2) / 2 → Mostrar a média na tela",
                  "Dividir por 2 → Ler nota 1 → Mostrar nota 2",
                  "A ordem dos passos não faz diferença para o computador",
                ],
                correctIndex: 1,
                explanation:
                  "Primeiro recebemos os dados (Entrada: nota 1 e nota 2), depois calculamos a média (Processamento) e por fim exibimos o resultado (Saída).",
              },
            },
          },
          {
            title: "Variáveis na Memória e Teste de Mesa",
            order: 2,
            xpReward: 15,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Imagine a memória RAM como uma estante cheia de gavetas com etiquetas. Uma variável é uma dessas gavetas: tem um nome (etiqueta) e guarda um valor dentro.",
                sections: [
                  {
                    heading: "A regra de ouro da atribuição (=)",
                    body: "Em programação, `x = 10` NÃO significa 'x é igual a 10' — significa 'guarde o valor 10 dentro da gaveta x'. Se você guardar um novo valor na mesma gaveta, o valor anterior é substituído!",
                    code: {
                      language: "javascript",
                      snippet: `// Teste de Mesa linha por linha:
let a = 5;    // gaveta a = 5
let b = 3;    // gaveta b = 3
a = a + b;    // lê a(5) + b(3) = 8 -> guarda 8 em a
b = a - 2;    // lê a(8) - 2 = 6 -> guarda 6 em b
// Final: a = 8, b = 6`,
                    },
                  },
                  {
                    heading: "Como trocar o valor de duas variáveis?",
                    body: "Se você tem suco de laranja no copo A e suco de uva no copo B, como trocar os dois sem misturar? Você precisa de um terceiro copo vazio (`aux`)! Esse é um dos exercícios mais clássicos de lógica.",
                  },
                ],
                keyTakeaways: [
                  "Variável = espaço nomeado na memória que guarda um valor por vez.",
                  "Teste de Mesa é simular no papel (ou na mente) o valor de cada variável linha por linha.",
                  "Para trocar A e B de lugar, use uma variável auxiliar `aux`.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt:
                  "Faça o Teste de Mesa linha por linha! Quais serão os valores finais de `x` e `y`?",
                language: "javascript",
                codeTemplate: `let x = 10;\nlet y = 4;\nx = x - y;\ny = x + 2;`,
                options: ["x = 10, y = 4", "x = 6, y = 8", "x = 6, y = 6", "x = 14, y = 16"],
                correctIndex: 1,
                explanation:
                  "Na linha 3, `x` recebe `10 - 4 = 6`. Na linha 4, `y` usa o NOVO valor de `x` (`6`) e recebe `6 + 2 = 8`. Resultado: `x = 6` e `y = 8`.",
              },
            },
          },
          {
            title: "Operadores Aritméticos, Precedência e Resto (%)",
            order: 3,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Assim como na matemática da escola, multiplicação e divisão acontecem antes de soma e subtração. E o operador `%` (módulo) devolve o RESTO de uma divisão inteira!",
                sections: [
                  {
                    heading: "Ordem de precedência e o truque do par/ímpar",
                    body: "1º Parênteses `( )` → 2º Potência → 3º `*`, `/`, `%` → 4º `+`, `-`.\n\nPor que o operador `%` (resto) é tão famoso na programação? Porque todo número par dividido por 2 deixa resto `0` (`8 % 2 === 0`), e todo ímpar deixa resto `1` (`9 % 2 === 1`)!",
                    code: {
                      language: "javascript",
                      snippet: `const mediaErrada = 6 + 8 / 2;   // 6 + 4 = 10 (armadilha!)
const mediaCerta = (6 + 8) / 2;  // 14 / 2 = 7 (use parênteses!)

const resto = 10 % 3;            // 10 ÷ 3 = 3 e sobra 1!
const ehPar = 14 % 2 === 0;      // true`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Na dúvida sobre a ordem das contas, use parênteses `( )` para deixar claro.",
                  "`a % b` calcula o resto da divisão inteira (não é porcentagem!).",
                  "`n % 2 === 0` é a forma universal de descobrir se um número é par.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual valor será guardado em `resultado` após executar a expressão?",
                language: "javascript",
                codeTemplate: `const resultado = 2 + 3 * 4 + (10 % 3);`,
                options: ["21", "15", "17", "23"],
                correctIndex: 1,
                explanation:
                  "Primeiro resolvemos `3 * 4 = 12` e `10 % 3 = 1` (resto de 10 dividido por 3). Depois somamos: `2 + 12 + 1 = 15`.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 2: Tomando Decisões com Lógica Booleana",
        description: "Ensine o computador a comparar valores e escolher caminhos diferentes.",
        order: 2,
        lessons: [
          {
            title: "Operadores Relacionais e Lógicos (E, OU, NÃO)",
            order: 1,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Expressões relacionais (`>`, `<`, `>=`, `===`) sempre respondem apenas duas coisas: Verdadeiro (`true`) ou Falso (`false`). Com `E` (`&&`) e `OU` (`||`), combinamos várias perguntas!",
                sections: [
                  {
                    heading: "A analogia da festa: E (&&) vs OU (||)",
                    body: "• Operador **E (`&&`)** é exigente: só dá `true` se TODAS as condições forem verdadeiras (ex: ter ingresso E ser maior de 18 anos).\n• Operador **OU (`||`)** é flexível: basta UMA condição ser verdadeira (ex: pagar com Pix OU com cartão).\n• Operador **NÃO (`!`)** inverte o resultado (`!true` vira `false`).",
                    code: {
                      language: "javascript",
                      snippet: `const idade = 20;
const temIngresso = true;
const ehVip = false;

const podeEntrar = idade >= 18 && (temIngresso || ehVip);
console.log(podeEntrar); // true`,
                    },
                  },
                ],
                keyTakeaways: [
                  "`true && false` é sempre `false` (o E exige tudo verdadeiro).",
                  "`true || false` é sempre `true` (o OU precisa de apenas um verdadeiro).",
                  "`!false` é `true`.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Avalie a expressão booleana abaixo. Qual será o valor de `aprovado`?",
                language: "javascript",
                codeTemplate: `const nota = 6.5;\nconst frequencia = 80;\nconst aprovado = nota >= 7 && frequencia >= 75;`,
                options: ["true", "false", "6.5", "undefined"],
                correctIndex: 1,
                explanation:
                  "`nota >= 7` é `false` (6.5 é menor que 7) e `frequencia >= 75` é `true`. Como o operador `&&` (E) exige que AMBAS sejam verdadeiras, `false && true` resulta em `false`.",
              },
            },
          },
          {
            title: "Estruturas Condicionais: Simples, Composta e Aninhada",
            order: 2,
            xpReward: 25,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Condicionais são bifurcações na estrada: dependendo do resultado da pergunta, o programa segue por um caminho e ignora os outros.",
                sections: [
                  {
                    heading: "Encadeando decisões sem sobreposição",
                    body: "Em uma cadeia `if / else if / else`, assim que o computador encontra a PRIMEIRA condição verdadeira, ele executa aquele bloco e pula todos os demais!",
                    code: {
                      language: "javascript",
                      snippet: `const media = 6.2;

if (media >= 7) {
  console.log("Aprovado!");
} else if (media >= 5) {
  console.log("Recuperação");
} else {
  console.log("Reprovado");
}`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Apenas um bloco de uma cadeia `if / else if / else` é executado.",
                  "A ordem das condições importa: teste sempre da faixa mais específica/alta para a mais ampla.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual mensagem será impressa quando `idade = 16`?",
                language: "javascript",
                codeTemplate: `const idade = 16;\nif (idade < 16) {\n  console.log("Não vota");\n} else if (idade < 18 || idade >= 70) {\n  console.log("Voto opcional");\n} else {\n  console.log("Voto obrigatório");\n}`,
                options: [
                  "Não vota",
                  "Voto opcional",
                  "Voto obrigatório",
                  "Imprime 'Não vota' e 'Voto opcional'",
                ],
                correctIndex: 1,
                explanation:
                  "`16 < 16` é falso, então passa para o `else if`. Como `16 < 18` é verdadeiro, imprime `'Voto opcional'` e encerra a estrutura.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 3: Repetições, Acumuladores e Modularização",
        description: "Automatize tarefas repetitivas e divida problemas grandes em funções.",
        order: 3,
        lessons: [
          {
            title: "Laços de Repetição: Enquanto (While) vs Para (For)",
            order: 1,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Imagine um personagem andando num tabuleiro até pegar a maçã: se você SABE exatamente quantos passos dar (ex: 10 passos), use `for`. Se NÃO SABE quantos passos faltam (ex: 'enquanto não encontrar a maçã'), use `while`!",
                sections: [
                  {
                    heading: "Quando usar for e quando usar while",
                    body: "Essa é a regra didática clássica do Guanabara:\n• Sabe o limite? **Laço `for`** (contagem fixa, percorrer uma lista).\n• Não sabe quando vai parar? **Laço `while`** (esperar o usuário digitar uma senha correta, ler dados até digitar 0).",
                    code: {
                      language: "javascript",
                      snippet: `// Sabe o limite: tabuada do 5 (1 até 5)
for (let i = 1; i <= 5; i++) {
  console.log(\`5 x \${i} = \${5 * i}\`);
}

// Não sabe o limite: repete enquanto houver tentativas
let vidas = 3;
while (vidas > 0) {
  vidas--; // MUITO IMPORTANTE: alterar a condição para evitar loop infinito!
}`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Sabe quantas vezes vai repetir? Use `for`.",
                  "Depende de uma condição dinâmica (como entrada do usuário)? Use `while`.",
                  "No `while`, sempre atualize a variável de controle para não cair em loop infinito.",
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt:
                  "Você precisa pedir a senha do usuário repetidamente ATÉ que ele digite a senha correta (sem saber quantas tentativas ele vai levar). Qual estrutura é mais indicada?",
                options: [
                  "Um `if` simples sem repetição",
                  "Um laço `while` (Enquanto a senha estiver errada, peça novamente)",
                  "Três variáveis separadas sem laço",
                  "Um `for` fixo de 1 até 3 mesmo que o usuário tente 10 vezes",
                ],
                correctIndex: 1,
                explanation:
                  "Como não sabemos previamente quantas tentativas o usuário fará até acertar, o laço `while` (com condição dinâmica) é a escolha ideal.",
              },
            },
          },
          {
            title: "Contadores, Acumuladores e Flags no Teste de Mesa",
            order: 2,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Dois padrões aparecem em 90% dos algoritmos: o **Contador** (sempre soma +1, conta quantos itens) e o **Acumulador** (soma valores variáveis, como o total de uma compra).",
                sections: [
                  {
                    heading: "Contador vs Acumulador na prática",
                    body: "Pense no caixa do supermercado: contar quantos produtos passaram no leitor é um **contador** (`qtd = qtd + 1`). Somar o preço de cada produto no valor da conta é um **acumulador** (`soma = soma + preco`).",
                    code: {
                      language: "javascript",
                      snippet: `const precos = [10, 25, 15];
let soma = 0; // acumulador começa em 0
let qtd = 0;  // contador começa em 0

for (const preco of precos) {
  soma = soma + preco; // 0 -> 10 -> 35 -> 50
  qtd = qtd + 1;       // 0 -> 1 -> 2 -> 3
}`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Contador = incrementa um passo fixo (`cont++`).",
                  "Acumulador = acumula valores dinâmicos (`soma += valor`) e quase sempre inicia em `0`.",
                  "Flag = valor especial (como digitar `999`) usado para sinalizar parada de um laço.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Faça o Teste de Mesa! Qual será o valor final de `soma`?",
                language: "javascript",
                codeTemplate: `let soma = 0;\nfor (let n = 1; n <= 4; n++) {\n  if (n % 2 === 0) {\n    soma += n;\n  }\n}`,
                options: ["10", "6", "4", "2"],
                correctIndex: 1,
                explanation:
                  "O laço percorre `1, 2, 3, 4`, mas o `if (n % 2 === 0)` só acumula os números pares: `2 + 4 = 6`.",
              },
            },
          },
          {
            title: "Vetores (Listas) e Funções Reutilizáveis",
            order: 3,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Em vez de criar `nota1, nota2, nota3... nota50`, usamos um **Vetor** (armário com posições numeradas começando no `0`). E para não copiar e colar código, criamos **Funções**!",
                sections: [
                  {
                    heading: "Dividir para conquistar",
                    body: "Uma função é como uma máquina de café: você aperta o botão passando os ingredientes (parâmetros) e ela devolve o café pronto (retorno). Se precisar de 10 cafés, você chama a máquina 10 vezes sem reconstruí-la!",
                    code: {
                      language: "javascript",
                      snippet: `function maiorNumero(lista) {
  let maior = lista[0]; // primeiro item está no índice 0!
  for (const n of lista) {
    if (n > maior) maior = n;
  }
  return maior;
}

console.log(maiorNumero([12, 45, 7, 30])); // 45`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Na maioria das linguagens, o primeiro elemento de um vetor fica no índice `0`.",
                  "Funções evitam repetição de código e facilitam testar cada parte isoladamente.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual elemento está na posição `frutas[2]` do vetor abaixo?",
                language: "javascript",
                codeTemplate: `const frutas = ["maçã", "banana", "uva", "manga"];\nconsole.log(frutas[2]);`,
                options: ['"banana"', '"uva"', '"maçã"', '"manga"'],
                correctIndex: 1,
                explanation:
                  "Como a contagem dos índices começa em `0`: índice 0 = maçã, índice 1 = banana, índice 2 = uva.",
              },
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TRILHA 2: PYTHON DO ZERO — MUNDOS 1, 2 E 3 (Inspirada no Curso em Vídeo)
  // =========================================================================
  {
    title: "Python do Zero (Mundos 1, 2 e 3)",
    description:
      "Do seu primeiro print('Olá, Mundo!') até listas, dicionários e funções — organizado nos 3 Mundos com explicações claras, exemplos reais e exercícios práticos.",
    slug: "python-do-zero",
    modules: [
      {
        title: "Mundo 1: Fundamentos, Tipos Primitivos e Textos",
        description:
          "Primeiros comandos em Python, leitura de dados, tipos primitivos e manipulação de strings.",
        order: 1,
        lessons: [
          {
            title: "Primeiro Programa, print(), input() e f-strings",
            order: 1,
            xpReward: 15,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Python foi criado para parecer leitura em inglês simples: sem ponto e vírgula obrigatório e com formatação elegante usando f-strings (`f'...'`).",
                sections: [
                  {
                    heading: "Conversando com o usuário",
                    body: "`print()` mostra mensagens na tela e `input()` lê o que o usuário digitar no teclado. Com `f\"...\"`, você coloca variáveis direto entre chaves `{ }`.",
                    code: {
                      language: "python",
                      snippet: `nome = "Miguel"
xp = 150
print(f"Olá, {nome}! Você já acumulou {xp} XP na DevLearn.")

# Formatando casas decimais com :.2f
preco = 49.9
print(f"Total: R$ {preco:.2f}")  # Total: R$ 49.90`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Coloque a letra `f` antes das aspas para interpolar variáveis: `f'Olá {nome}'`.",
                  "`:.2f` formata números decimais com exatamente 2 casas após o ponto.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "O que será exibido na tela ao executar o código Python abaixo?",
                language: "python",
                codeTemplate: `linguagem = "Python"\nmundo = 1\nprint(f"Bem-vindo ao {linguagem} - Mundo {mundo}")`,
                options: [
                  "Bem-vindo ao {linguagem} - Mundo {mundo}",
                  "Bem-vindo ao Python - Mundo 1",
                  "SyntaxError por causa do f antes das aspas",
                  "Bem-vindo ao Python 1",
                ],
                correctIndex: 1,
                explanation:
                  "O prefixo `f` cria uma f-string que substitui `{linguagem}` por `Python` e `{mundo}` por `1`.",
              },
            },
          },
          {
            title: "Tipos Primitivos (int, float, bool, str) e Conversão",
            order: 2,
            xpReward: 15,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "A pegadinha nº 1 de quem começa em Python: `input()` SEMPRE devolve texto (`str`)! Se você não converter com `int()` ou `float()`, `'5' + '3'` vira `'53'` em vez de `8`!",
                sections: [
                  {
                    heading: "Os 4 tipos primitivos essenciais",
                    body: "• `int`: números inteiros (`7`, `-4`, `2026`)\n• `float`: números com ponto flutuante (`4.5`, `3.14` — sempre ponto, nunca vírgula!)\n• `bool`: `True` ou `False` (sempre com inicial maiúscula em Python!)\n• `str`: textos entre aspas (`'Olá'`, `'7'`).",
                    code: {
                      language: "python",
                      snippet: `texto_a = "5"
texto_b = "3"
print(texto_a + texto_b)          # "53" (juntou os textos!)

num_a = int(texto_a)
num_b = int(texto_b)
print(num_a + num_b)              # 8 (somou os números!)`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Em Python, `True` e `False` começam com letra MAIÚSCULA.",
                  "Sempre converta `int(input(...))` ou `float(input(...))` antes de fazer contas.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual será a saída exata do código abaixo?",
                language: "python",
                codeTemplate: `a = "10"\nb = "20"\nprint(a + b, int(a) + int(b))`,
                options: ["30 30", "1020 30", "1020 1020", "TypeError"],
                correctIndex: 1,
                explanation:
                  "`'10' + '20'` concatena strings gerando `'1020'`. Já `int('10') + int('20')` converte ambos para inteiros e soma: `30`.",
              },
            },
          },
          {
            title: "Manipulando Textos (Fatiamento, len, strip e upper)",
            order: 3,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Em Python, toda string é uma cadeia de caracteres numerada a partir do 0. O fatiamento (`texto[inicio:fim]`) e métodos como `.strip()` e `.upper()` resolvem problemas reais em segundos.",
                sections: [
                  {
                    heading: "Fatiamento (Slicing) sem erro",
                    body: "Na fatia `frase[0:5]`, o Python pega do índice `0` até o `4` — o número final (`5`) fica sempre de fora! E `.strip()` limpa espaços acidentais antes e depois do texto digitado pelo usuário.",
                    code: {
                      language: "python",
                      snippet: `frase = "  Curso de Python  "
limpa = frase.strip()       # "Curso de Python"
print(limpa[0:5])           # "Curso"
print(limpa[-6:])           # "Python" (conta de trás pra frente!)
print(len(limpa))           # 15 caracteres`,
                    },
                  },
                ],
                keyTakeaways: [
                  "No slicing `s[inicio:fim]`, o índice `fim` não é incluído.",
                  "`.strip()` remove espaços extras nas bordas — indispensável para validar entradas.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "O que a fatia `palavra[0:3]` retorna em Python?",
                language: "python",
                codeTemplate: `palavra = "DevLearn"\nprint(palavra[0:3])`,
                options: ['"DevL"', '"Dev"', '"evL"', '"De"'],
                correctIndex: 1,
                explanation:
                  "Os índices capturados são `0 ('D')`, `1 ('e')` e `2 ('v')` — o índice `3` fica de fora, retornando `'Dev'`.",
              },
            },
          },
        ],
      },
      {
        title: "Mundo 2: Estruturas de Controle (Condições e Laços)",
        description:
          "Indentação obrigatória, decisões aninhadas com elif, laço for com range e validação com while.",
        order: 2,
        lessons: [
          {
            title: "Condições Aninhadas com if, elif e else",
            order: 1,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Em Python não existem chaves `{ }` para abrir blocos! Quem manda no que está dentro do `if` são os dois pontos `:` e a **indentação** (4 espaços).",
                sections: [
                  {
                    heading: "Limpando decisões com elif",
                    body: "`elif` é a junção de `else + if`. Você pode usar quantos `elif` precisar para testar múltiplas faixas sem aninhar blocos confusos.",
                    code: {
                      language: "python",
                      snippet: `xp_semana = 180

if xp_semana >= 300:
    liga = "Cobalto"
elif xp_semana >= 150:
    liga = "Ouro"
else:
    liga = "Prata"

print(f"Sua liga atual: {liga}")  # Ouro`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Use `:` ao final da linha do `if`, `elif` e `else` e indente o bloco interno.",
                  "Apenas o primeiro ramo verdadeiro é executado.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual saída será impressa se `temp = 28`?",
                language: "python",
                codeTemplate: `temp = 28\nif temp < 15:\n    print("Frio")\nelif temp <= 28:\n    print("Agradável")\nelse:\n    print("Calor")`,
                options: ['"Frio"', '"Agradável"', '"Calor"', "Nada é impresso"],
                correctIndex: 1,
                explanation:
                  "`28 < 15` é falso; no `elif`, `28 <= 28` é verdadeiro (menor OU igual), então imprime `'Agradável'`.",
              },
            },
          },
          {
            title: "Laço for + range() na Prática",
            order: 2,
            xpReward: 25,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "A função `range(inicio, fim, passo)` gera sequências numéricas sob demanda. Assim como no fatiamento, o número `fim` NÃO é incluído!",
                sections: [
                  {
                    heading: "Contagem normal e contagem regressiva",
                    body: "Para contar de 1 até 5, escrevemos `range(1, 6)`. Para contagem regressiva de 5 até 1, usamos passo negativo: `range(5, 0, -1)`!",
                    code: {
                      language: "python",
                      snippet: `# Pares de 0 até 8 (pulando de 2 em 2)
for n in range(0, 10, 2):
    print(n)  # 0, 2, 4, 6, 8

# Contagem regressiva de foguete!
for c in range(3, 0, -1):
    print(c)  # 3, 2, 1`,
                    },
                  },
                ],
                keyTakeaways: [
                  "`range(1, 6)` gera `1, 2, 3, 4, 5` (o último valor sempre fica de fora).",
                  "O terceiro argumento define o passo (pode ser `2`, `-1`, etc.).",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Quais números serão gerados por `list(range(1, 6, 2))`?",
                language: "python",
                codeTemplate: `print(list(range(1, 6, 2)))`,
                options: ["[1, 2, 3, 4, 5]", "[1, 3, 5]", "[1, 3, 5, 6]", "[2, 4, 6]"],
                correctIndex: 1,
                explanation:
                  "Começa em `1`, pula de `2` em `2` (`1`, `3`, `5`) e para antes de atingir `6`, gerando `[1, 3, 5]`.",
              },
            },
          },
          {
            title: "Laço while, Validação de Dados e break",
            order: 3,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Use `while True:` combinado com `break` quando quiser ler dados até encontrar uma condição de parada (flag) sem duplicar o `input()` antes do laço.",
                sections: [
                  {
                    heading: "Padrão limpo de parada com break",
                    body: "O comando `break` interrompe imediatamente o laço atual — perfeito para menus interativos ou flags como `999`.",
                    code: {
                      language: "python",
                      snippet: `valores = [10, 20, 999, 50]
soma = 0

for v in valores:
    if v == 999:
        break  # para imediatamente sem somar 999 nem 50!
    soma += v

print(soma)  # 30`,
                    },
                  },
                ],
                keyTakeaways: [
                  "`break` encerra o laço imediatamente.",
                  "`continue` pula apenas a iteração atual e vai para a próxima.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual valor será impresso para `total` após o laço com `break`?",
                language: "python",
                codeTemplate: `total = 0\nfor n in [5, 10, 0, 20]:\n    if n == 0:\n        break\n    total += n\nprint(total)`,
                options: ["35", "15", "0", "20"],
                correctIndex: 1,
                explanation:
                  "Soma `5 + 10 = 15`. Ao encontrar `0`, o `break` interrompe o laço antes de processar o `20`.",
              },
            },
          },
        ],
      },
      {
        title: "Mundo 3: Estruturas Compostas e Funções",
        description:
          "Tuplas, listas, dicionários, list comprehensions e funções seguras com try/except.",
        order: 3,
        lessons: [
          {
            title: "Tuplas e Listas: Mutabilidade, append e Slicing",
            order: 1,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Frase clássica do Mundo 3: **'Tuplas são IMUTÁVEIS!'** Use `( )` para dados fixos (como meses do ano) e `[ ]` (listas) quando precisar adicionar, remover ou ordenar elementos.",
                sections: [
                  {
                    heading: "Cuidados ao copiar listas em Python",
                    body: "`b = a` NÃO copia a lista — cria uma ligação entre as duas! Para fazer uma cópia independente, use `b = a[:]` ou `a.copy()`.",
                    code: {
                      language: "python",
                      snippet: `dias = ("Seg", "Ter", "Qua")  # Tupla: não aceita alteração
skills = ["Logica", "Python"]
skills.append("JS")            # Lista: mutável!

copia_segura = skills[:]       # cópia real usando fatiamento completo`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Tuplas `( )` são imutáveis; Listas `[ ]` são mutáveis.",
                  "Use `lista[:]` ou `lista.copy()` para clonar uma lista sem criar ligação.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Por que `a` também mudou no código abaixo?",
                language: "python",
                codeTemplate: `a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)`,
                options: [
                  "Imprime [1, 2, 3] porque b é uma cópia independente",
                  "Imprime [1, 2, 3, 4] porque `b = a` faz ambos apontarem para a mesma lista na memória",
                  "Lança TypeError porque listas são imutáveis",
                  "Imprime [4]",
                ],
                correctIndex: 1,
                explanation:
                  "Atribuir `b = a` cria uma referência para a MESMA lista. Para copiar sem ligação, use `b = a[:]`.",
              },
            },
          },
          {
            title: "Dicionários, .get() e List Comprehensions",
            order: 2,
            xpReward: 35,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Dicionários `{chave: valor}` permitem identificar cada dado por nome em vez de número de posição. E com `.get()` + list comprehensions, seu código fica limpo e profissional.",
                sections: [
                  {
                    heading: "Acesso seguro e transformação em 1 linha",
                    body: "Use `dict.get('chave', padrao)` para evitar `KeyError`, e `[expr for item in lista if cond]` para filtrar e transformar coleções.",
                    code: {
                      language: "python",
                      snippet: `dev = {"nome": "Ana", "xp": 240}
streak = dev.get("streak", 0)  # 0 (sem KeyError!)

notas = [4, 7, 9, 5]
aprovadas = [n for n in notas if n >= 7]  # [7, 9]`,
                    },
                  },
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual é o resultado de `[x * 2 for x in [1, 2, 3, 4] if x > 2]`?",
                language: "python",
                codeTemplate: `res = [x * 2 for x in [1, 2, 3, 4] if x > 2]`,
                options: ["[2, 4, 6, 8]", "[6, 8]", "[3, 4]", "[4, 6, 8]"],
                correctIndex: 1,
                explanation:
                  "O filtro `if x > 2` seleciona `3` e `4`; multiplicando cada um por 2, gera `[6, 8]`.",
              },
            },
          },
          {
            title: "Funções (def), Escopo e Tratamento de Erros (try/except)",
            order: 3,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Com `def`, criamos rotinas reutilizáveis com parâmetros opcionais e `return`. E com `try / except`, evitamos que um dado inválido derrube o programa inteiro!",
                sections: [
                  {
                    heading: "Blindando funções contra erros de entrada",
                    body: "Se o usuário tentar dividir por zero ou digitar texto onde era número, `try/except` captura a exceção e devolve uma resposta amigável.",
                    code: {
                      language: "python",
                      snippet: `def dividir(a: float, b: float) -> float:
    try:
        return a / b
    except ZeroDivisionError:
        return 0.0

print(dividir(10, 2))  # 5.0
print(dividir(10, 0))  # 0.0 (não trava o sistema!)`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Capture exceções específicas (`ValueError`, `ZeroDivisionError`) em vez de `except:` genérico.",
                  "Variáveis criadas dentro de uma função têm escopo local.",
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt:
                  "Qual exceção devemos capturar em `try/except` quando `int('abc')` falha ao converter texto não numérico?",
                options: [
                  "ZeroDivisionError",
                  "ValueError",
                  "IndexError",
                  "KeyError",
                ],
                correctIndex: 1,
                explanation:
                  "Tentar converter `'abc'` com `int()` lança `ValueError` porque o tipo é string, mas o valor não representa um número inteiro válido.",
              },
            },
          },
        ],
      },
    ],
  },
];
