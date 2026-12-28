import type { LessonActivity } from "./lesson-content";

export const LESSON_ACTIVITIES_PART1: Record<string, LessonActivity[]> = {
  // =========================================================================
  // TRILHA 1: LÓGICA DE PROGRAMAÇÃO & ALGORITMOS (8 lições)
  // =========================================================================
  "O que é um Algoritmo? (Da Receita ao Código)": [
    {
      id: "log-1-2",
      type: "multiple-choice",
      prompt: "Qual é a sequência clássica das três etapas de quase todo algoritmo computacional?",
      language: "pseudocode",
      options: [
        "Saída → Processamento → Entrada",
        "Entrada → Processamento → Saída",
        "Compilação → Loop → Banco de Dados",
        "Variável → Erro → Reinício",
      ],
      correctIndex: 1,
      explanation:
        "Todo algoritmo recebe dados (Entrada), transforma ou calcula algo (Processamento) e devolve um resultado (Saída).",
    },
    {
      id: "log-1-3",
      type: "code-input",
      prompt:
        "Escreva uma instrução simples em pseudocódigo ou JavaScript que exiba a mensagem \"Olá Mundo\" (use escreva(...) ou console.log(...)).",
      language: "javascript",
      placeholder: 'Ex.: console.log("Olá Mundo") ou escreva("Olá Mundo")',
      hint: "Use o comando de saída de dados (escreva, console.log ou print) com a mensagem entre aspas.",
      acceptedAnswers: [
        'console.log("Olá Mundo")',
        'console.log("Ola Mundo")',
        'escreva("Olá Mundo")',
        'escreva("Ola Mundo")',
        'print("Olá Mundo")',
        'print("Ola Mundo")',
      ],
      requiredPatterns: [
        "(?:console\\.log|escreva|print)\\s*\\(\\s*['\"]ol[aá][,\\s!]*mundo!?['\"]\\s*\\)",
      ],
      caseInsensitive: true,
      sampleSolution: 'console.log("Olá Mundo")',
      explanation:
        "Perfeito! A saída de dados é o momento em que o algoritmo comunica o resultado ao usuário.",
    },
    {
      id: "log-1-4",
      type: "multiple-choice",
      prompt: "Por que a ordem dos passos importa tanto em um algoritmo?",
      language: "pseudocode",
      options: [
        "Não importa, o computador sempre descobre a ordem certa sozinho",
        "Porque o computador executa instruções sequencialmente, uma após a outra, exatamente na ordem escrita",
        "Porque algoritmos só funcionam em ordem alfabética",
        "A ordem só importa se o programa tiver mais de 100 linhas",
      ],
      correctIndex: 1,
      explanation:
        "Um computador é extremamente literal: inverter dois passos (como calcular antes de ler a entrada) gera resultados errados ou erros de execução.",
    },
    {
      id: "log-1-5",
      type: "code-input",
      prompt:
        "Escreva uma linha que guarde o resultado da soma de 10 + 5 em uma variável chamada `total` (em JS: `let total = ...` ou pseudocódigo `total = ...`).",
      language: "javascript",
      hint: "Atribua 10 + 5 à variável total usando o operador =.",
      acceptedAnswers: [
        "let total = 10 + 5",
        "const total = 10 + 5",
        "total = 10 + 5",
        "total <- 10 + 5",
      ],
      requiredPatterns: ["\\btotal\\b\\s*(?:=|<-)\\s*(?:10\\s*\\+\\s*5|5\\s*\\+\\s*10)"],
      caseInsensitive: true,
      sampleSolution: "let total = 10 + 5",
      explanation:
        "Excelente! Você representou o processamento (10 + 5) armazenando o resultado na memória.",
    },
  ],

  "Variáveis na Memória e Teste de Mesa": [
    {
      id: "log-2-2",
      type: "multiple-choice",
      prompt:
        "No teste de mesa abaixo, qual será o valor final de `pontos`?",
      language: "javascript",
      codeTemplate: `let pontos = 10;\npontos = pontos + 5;\npontos = pontos * 2;`,
      options: ["15", "20", "30", "25"],
      correctIndex: 2,
      explanation:
        "Primeiro pontos vira 10 + 5 = 15. Depois 15 * 2 = 30. O teste de mesa acompanha cada reatribuição passo a passo.",
    },
    {
      id: "log-2-3",
      type: "code-input",
      prompt:
        "Declare uma variável chamada `idade` recebendo o valor numérico `20`.",
      language: "javascript",
      hint: "Use a palavra-chave let (ou atribuição simples), o nome da variável, sinal de igual e o número sem aspas.",
      acceptedAnswers: ["let idade = 20", "const idade = 20", "idade = 20", "idade <- 20"],
      requiredPatterns: ["\\bidade\\b\\s*(?:=|<-)\\s*20\\b"],
      caseInsensitive: true,
      sampleSolution: "let idade = 20",
      explanation:
        "Muito bem! Números não levam aspas — assim o computador sabe que pode fazer contas com `idade`.",
    },
    {
      id: "log-2-4",
      type: "multiple-choice",
      prompt:
        "Para trocar os valores de duas variáveis `a` e `b` sem perder nenhum dado, o que geralmente usamos na lógica clássica?",
      language: "pseudocode",
      options: [
        "Escrevemos apenas a = b e b = a",
        "Uma terceira variável auxiliar (temp) para guardar um dos valores antes de sobrescrever",
        "Apagamos a memória RAM",
        "Não é possível trocar valores de variáveis",
      ],
      correctIndex: 1,
      explanation:
        "Se fizermos a = b direto, o valor antigo de `a` é sobrescrito e perdido. A variável auxiliar `temp = a` preserva o valor original.",
    },
    {
      id: "log-2-5",
      type: "code-input",
      prompt:
        "Escreva a instrução que soma `1` ao valor atual da variável `vidas` e salva de volta em `vidas`.",
      language: "javascript",
      hint: "Some 1 à variável usando atribuição composta (+=), incremento (++) ou reatribuição com + 1.",
      acceptedAnswers: [
        "vidas = vidas + 1",
        "vidas += 1",
        "vidas++",
        "vidas <- vidas + 1",
      ],
      requiredPatterns: [
        "(?:\\bvidas\\b\\s*(?:=|<-)\\s*\\bvidas\\b\\s*\\+\\s*1|\\bvidas\\b\\s*\\+=\\s*1|\\bvidas\\s*\\+\\+)",
      ],
      caseInsensitive: true,
      sampleSolution: "vidas = vidas + 1",
      explanation:
        "Boa! Atualizar uma variável usando o valor antigo dela é a base de contadores, placares e loops.",
    },
  ],

  "Operadores Aritméticos, Precedência e Resto (%)": [
    {
      id: "log-3-2",
      type: "multiple-choice",
      prompt: "Qual é o resultado da expressão `2 + 3 * 4` respeitando a precedência matemática?",
      language: "javascript",
      options: ["20", "14", "24", "9"],
      correctIndex: 1,
      explanation:
        "A multiplicação (*) tem precedência sobre a soma (+): primeiro 3 * 4 = 12, depois 2 + 12 = 14.",
    },
    {
      id: "log-3-3",
      type: "code-input",
      prompt:
        "Escreva a expressão que calcula o resto da divisão de `numero` por `2` usando o operador módulo (`%`).",
      language: "javascript",
      hint: "Use o símbolo % entre numero e 2.",
      acceptedAnswers: [
        "numero % 2",
        "const resto = numero % 2",
        "let resto = numero % 2",
        "resto = numero % 2",
      ],
      requiredPatterns: ["\\bnumero\\b\\s*%\\s*2\\b"],
      caseInsensitive: true,
      sampleSolution: "numero % 2",
      explanation:
        "Perfeito! O operador `%` devolve o resto da divisão inteira — quando `numero % 2 === 0`, o número é par!",
    },
    {
      id: "log-3-4",
      type: "multiple-choice",
      prompt: "Qual é o valor de `17 % 5`?",
      language: "javascript",
      options: ["3", "2", "5", "0"],
      correctIndex: 1,
      explanation:
        "5 cabe 3 vezes em 17 (3 * 5 = 15), sobrando exatamente 2 de resto.",
    },
    {
      id: "log-3-5",
      type: "code-input",
      prompt:
        "Escreva a fórmula para calcular a média entre `n1` e `n2` usando parênteses para garantir a precedência correta.",
      language: "javascript",
      hint: "Coloque n1 + n2 entre parênteses antes de dividir por 2.",
      acceptedAnswers: [
        "(n1 + n2) / 2",
        "const media = (n1 + n2) / 2",
        "let media = (n1 + n2) / 2",
        "media = (n1 + n2) / 2",
      ],
      requiredPatterns: ["\\(\\s*n1\\s*\\+\\s*n2\\s*\\)\\s*/\\s*2"],
      caseInsensitive: true,
      sampleSolution: "(n1 + n2) / 2",
      explanation:
        "Isso mesmo! Sem os parênteses, `n1 + n2 / 2` dividiria apenas `n2` por 2, errando a média.",
    },
  ],

  "Operadores Relacionais e Lógicos (E, OU, NÃO)": [
    {
      id: "log-4-2",
      type: "multiple-choice",
      prompt:
        "Se `idade = 16` e `temIngresso = true`, qual o resultado de `idade >= 18 && temIngresso`?",
      language: "javascript",
      options: ["true", "false", "16", "undefined"],
      correctIndex: 1,
      explanation:
        "No operador E (`&&`), TODAS as condições precisam ser verdadeiras. Como `16 >= 18` é falso, o resultado inteiro é `false`.",
    },
    {
      id: "log-4-3",
      type: "code-input",
      prompt:
        "Escreva a condição que verifica se `nota` é maior ou igual a `7`.",
      language: "javascript",
      hint: "Use o operador relacional >=.",
      acceptedAnswers: ["nota >= 7", "if (nota >= 7)"],
      requiredPatterns: ["\\bnota\\b\\s*>=\\s*7\\b"],
      caseInsensitive: true,
      sampleSolution: "nota >= 7",
      explanation:
        "Certo! `>=` testa se o valor à esquerda é maior OU exatamente igual ao valor à direita.",
    },
    {
      id: "log-4-4",
      type: "multiple-choice",
      prompt: "O que o operador de negação `!` (ou `not`) faz com o valor `false`?",
      language: "javascript",
      options: ["Continua false", "Transforma em true", "Transforma em 0", "Gera erro"],
      correctIndex: 1,
      explanation:
        "O operador NÃO inverte o valor lógico: `!false` vira `true` e `!true` vira `false`.",
    },
    {
      id: "log-4-5",
      type: "code-input",
      prompt:
        "Escreva uma expressão lógica que seja verdadeira se `isAdmin` OU `isOwner` for verdadeiro (use `||` ou `or`).",
      language: "javascript",
      hint: "Combine isAdmin e isOwner com || (ou `or`).",
      acceptedAnswers: ["isAdmin || isOwner", "isAdmin or isOwner"],
      requiredPatterns: ["\\bisAdmin\\b\\s*(?:\\|\\||or)\\s*\\bisOwner\\b"],
      caseInsensitive: true,
      sampleSolution: "isAdmin || isOwner",
      explanation:
        "Mandou bem! Com o operador OU (`||`), basta que pelo menos uma das condições seja verdadeira.",
    },
  ],

  "Estruturas Condicionais: Simples, Composta e Aninhada": [
    {
      id: "log-5-2",
      type: "multiple-choice",
      prompt:
        "Quando um `if` é verdadeiro em uma cadeia `if / else if / else`, o que acontece com os blocos `else if` seguintes?",
      language: "javascript",
      options: [
        "Todos eles também são executados",
        "São ignorados, pois apenas o primeiro ramo verdadeiro é executado",
        "O programa entra em loop",
        "O `else` sempre executa no final",
      ],
      correctIndex: 1,
      explanation:
        "Em uma cadeia condicional, os testes são mutuamente exclusivos: assim que um bloco entra, os demais ramos são pulados.",
    },
    {
      id: "log-5-3",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de um `if` que verifica se a variável `saldo` é maior que `0`.",
      language: "javascript",
      hint: "Comece com a palavra-chave if seguida da condição comparando saldo e 0 com o operador >.",
      acceptedAnswers: ["if (saldo > 0)", "if (saldo > 0) {", "if saldo > 0:"],
      requiredPatterns: ["\\bif\\b\\s*\\(?\\s*saldo\\s*>\\s*0\\s*\\)?"],
      caseInsensitive: true,
      sampleSolution: "if (saldo > 0)",
      explanation:
        "Exato! O bloco interno do `if` só roda quando a condição avaliada resulta em verdadeiro.",
    },
    {
      id: "log-5-4",
      type: "code-fill",
      prompt: "O que será impresso para `temperatura = 28`?",
      language: "javascript",
      codeTemplate: `const temperatura = 28;\nif (temperatura >= 30) {\n  console.log("Calor intenso");\n} else if (temperatura >= 20) {\n  console.log("Agradável");\n} else {\n  console.log("Frio");\n}`,
      options: ["Calor intenso", "Agradável", "Frio", "Nada é impresso"],
      correctIndex: 1,
      explanation:
        "28 não é >= 30, então testa o `else if`: 28 >= 20 é verdadeiro, imprimindo \"Agradável\".",
    },
    {
      id: "log-5-5",
      type: "code-input",
      prompt:
        "Escreva um `if / else` curto (ou apenas o bloco `else`) onde se `x % 2 === 0` imprime `\"Par\"`, senão imprime `\"Impar\"`.",
      language: "javascript",
      placeholder: 'if (x % 2 === 0) { console.log("Par"); } else { console.log("Impar"); }',
      hint: "Use if (x % 2 === 0) ... else ...",
      acceptedAnswers: [
        'if (x % 2 === 0) { console.log("Par") } else { console.log("Impar") }',
        'if (x % 2 == 0) { console.log("Par") } else { console.log("Impar") }',
      ],
      requiredPatterns: [
        "\\bif\\b.*x\\s*%\\s*2\\s*===?\\s*0",
        "\\belse\\b",
        "par",
        "[ií]mpar",
      ],
      caseInsensitive: true,
      sampleSolution: 'if (x % 2 === 0) { console.log("Par"); } else { console.log("Impar"); }',
      explanation:
        "Ótima lógica! A condicional composta garante que exatamente um dos dois caminhos será seguido.",
    },
  ],

  "Laços de Repetição: Enquanto (While) vs Para (For)": [
    {
      id: "log-6-2",
      type: "multiple-choice",
      prompt: "Quando geralmente preferimos usar `for` em vez de `while`?",
      language: "pseudocode",
      options: [
        "Quando não temos ideia de quantas vezes vai repetir",
        "Quando sabemos previamente o número exato de repetições ou estamos percorrendo uma sequência",
        "Quando queremos criar um loop infinito de propósito",
        "O `for` só serve para somar números negativos",
      ],
      correctIndex: 1,
      explanation:
        "O `for` brilha em contagens definidas (ex.: de 1 até 10) e iterações sobre listas; o `while` é ideal quando repetimos até uma condição mudar.",
    },
    {
      id: "log-6-3",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de um laço `for` em JavaScript que vai de `let i = 0` enquanto `i < 5` somando `i++`.",
      language: "javascript",
      hint: "Use as 3 partes dentro do parêntese separadas por ponto e vírgula.",
      acceptedAnswers: [
        "for (let i = 0; i < 5; i++)",
        "for (let i = 0; i < 5; i++) {",
        "for (let i = 0; i < 5; i += 1)",
      ],
      requiredPatterns: ["for\\s*\\(\\s*let\\s+i\\s*=\\s*0\\s*;\\s*i\\s*<\\s*5\\s*;\\s*(?:i\\+\\+|i\\s*\\+=\\s*1)\\s*\\)"],
      sampleSolution: "for (let i = 0; i < 5; i++)",
      explanation:
        "Perfeito! Inicialização (`let i = 0`), condição (`i < 5`) e incremento (`i++`) juntos em uma linha clara.",
    },
    {
      id: "log-6-4",
      type: "multiple-choice",
      prompt: "O que causa o famoso bug de \"loop infinito\" em um laço `while`?",
      language: "javascript",
      options: [
        "Usar a variável chamada `i`",
        "A condição do `while` nunca se tornar falsa (por exemplo, esquecer de atualizar o contador)",
        "Colocar `console.log` dentro do laço",
        "Usar números maiores que 100",
      ],
      correctIndex: 1,
      explanation:
        "Se nenhuma variável envolvida na condição muda dentro do `while`, a condição permanece verdadeira para sempre.",
    },
    {
      id: "log-6-5",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de um laço `while` que continue executando enquanto `tentativas > 0`.",
      language: "javascript",
      hint: "Comece com while seguido da condição que testa se tentativas ainda é maior que zero.",
      acceptedAnswers: [
        "while (tentativas > 0)",
        "while (tentativas > 0) {",
        "while tentativas > 0:",
      ],
      requiredPatterns: ["\\bwhile\\b\\s*\\(?\\s*tentativas\\s*>\\s*0\\s*\\)?"],
      caseInsensitive: true,
      sampleSolution: "while (tentativas > 0)",
      explanation:
        "Show! Só lembre sempre de decrementar `tentativas` dentro do bloco para o laço encerrar corretamente.",
    },
  ],

  "Contadores, Acumuladores e Flags no Teste de Mesa": [
    {
      id: "log-7-2",
      type: "multiple-choice",
      prompt: "Qual é a diferença principal entre um **contador** e um **acumulador**?",
      language: "pseudocode",
      options: [
        "Nenhuma, são sinônimos exatos",
        "O contador soma sempre um valor constante (geralmente +1); o acumulador soma valores variáveis (como preços de itens)",
        "O acumulador só funciona com texto",
        "O contador sempre começa em 100",
      ],
      correctIndex: 1,
      explanation:
        "Contador conta ocorrências (`qtd = qtd + 1`), enquanto acumulador totaliza grandezas variáveis (`total = total + preco`).",
    },
    {
      id: "log-7-3",
      type: "code-input",
      prompt:
        "Escreva a linha que acumula o valor de `preco` dentro da variável `soma`.",
      language: "javascript",
      hint: "Use o operador de soma acumulada (+=) ou reatribua a variável somando preco a ela mesma.",
      acceptedAnswers: ["soma += preco", "soma = soma + preco", "soma <- soma + preco"],
      requiredPatterns: ["(?:\\bsoma\\b\\s*\\+=\\s*\\bpreco\\b|\\bsoma\\b\\s*(?:=|<-)\\s*\\bsoma\\b\\s*\\+\\s*\\bpreco\\b)"],
      caseInsensitive: true,
      sampleSolution: "soma += preco",
      explanation:
        "Excelente! Esse é o padrão clássico de acumulador usado em carrinhos de compras e médias.",
    },
    {
      id: "log-7-4",
      type: "multiple-choice",
      prompt: "Para que serve uma variável **flag** (bandeira booleana) como `let encontrou = false`?",
      language: "javascript",
      options: [
        "Para desenhar uma bandeira na tela",
        "Para sinalizar se um evento ou condição ocorreu durante um laço (ex.: item encontrado)",
        "Para acelerar a internet do usuário",
        "Para substituir todas as funções do programa",
      ],
      correctIndex: 1,
      explanation:
        "Flags booleanas (`true`/`false`) guardam um estado simples que pode ser verificado após o término de uma busca ou validação.",
    },
    {
      id: "log-7-5",
      type: "code-input",
      prompt:
        "Declare uma flag booleana chamada `encontrou` iniciando como falsa (`false`).",
      language: "javascript",
      hint: "Declare a variável booleana usando o valor lógico falso sem aspas.",
      acceptedAnswers: [
        "let encontrou = false",
        "encontrou = false",
        "encontrou = False",
      ],
      requiredPatterns: ["\\bencontrou\\b\\s*=\\s*false\\b"],
      caseInsensitive: true,
      sampleSolution: "let encontrou = false",
      explanation:
        "Certinho! Começamos com `false` e mudamos para `true` assim que o item procurado aparecer.",
    },
  ],

  "Vetores (Listas) e Funções Reutilizáveis": [
    {
      id: "log-8-2",
      type: "multiple-choice",
      prompt: "Em linguagens como JavaScript e Python, qual é o índice do PRIMEIRO elemento de um vetor/lista?",
      language: "javascript",
      options: ["1", "0", "-1", "depende do tamanho da lista"],
      correctIndex: 1,
      explanation:
        "Listas/arrays são indexados a partir de `0` (`lista[0]` é o primeiro elemento).",
    },
    {
      id: "log-8-3",
      type: "code-input",
      prompt:
        "Crie um array chamado `notas` contendo os números `8`, `9` e `10`.",
      language: "javascript",
      hint: "Declare com const/let e coloque os três números separados por vírgula dentro de colchetes.",
      acceptedAnswers: [
        "const notas = [8, 9, 10]",
        "let notas = [8, 9, 10]",
        "notas = [8, 9, 10]",
      ],
      requiredPatterns: ["\\bnotas\\b\\s*=\\s*\\[\\s*8\\s*,\\s*9\\s*,\\s*10\\s*\\]"],
      caseInsensitive: true,
      sampleSolution: "const notas = [8, 9, 10]",
      explanation:
        "Perfeito! Vetores permitem agrupar vários valores relacionados sob um único nome.",
    },
    {
      id: "log-8-4",
      type: "multiple-choice",
      prompt: "Qual a maior vantagem de encapsular um cálculo repetido dentro de uma função?",
      language: "javascript",
      options: [
        "Deixar o arquivo maior",
        "Reutilizar a lógica em vários lugares sem duplicar código e facilitar manutenção",
        "Evitar o uso de variáveis",
        "Impedir que o código receba parâmetros",
      ],
      correctIndex: 1,
      explanation:
        "Funções promovem o princípio DRY (Don't Repeat Yourself): se a regra mudar, você corrige em um único lugar.",
    },
    {
      id: "log-8-5",
      type: "code-input",
      prompt:
        "Escreva a expressão que acessa o PRIMEIRO elemento do vetor `notas`.",
      language: "javascript",
      hint: "Use o nome do vetor seguido do índice 0 entre colchetes.",
      acceptedAnswers: ["notas[0]", "console.log(notas[0])"],
      requiredPatterns: ["\\bnotas\\s*\\[\\s*0\\s*\\]"],
      caseInsensitive: true,
      sampleSolution: "notas[0]",
      explanation:
        "Isso aí! `notas[0]` aponta diretamente para a primeira posição do vetor.",
    },
  ],

  // =========================================================================
  // TRILHA 2: PYTHON DO ZERO (9 lições)
  // =========================================================================
  "Primeiro Programa, print(), input() e f-strings": [
    {
      id: "py-1-2",
      type: "multiple-choice",
      prompt: "Qual é o tipo de dado que a função `input()` SEMPRE retorna em Python?",
      language: "python",
      options: ["int", "float", "str (texto)", "bool"],
      correctIndex: 2,
      explanation:
        "`input()` sempre devolve uma string (`str`), mesmo que o usuário digite números! Por isso usamos `int()` ou `float()` quando precisamos calcular.",
    },
    {
      id: "py-1-3",
      type: "code-input",
      prompt:
        "Escreva um comando Python usando `print()` para exibir exatamente a frase `Olá Python`.",
      language: "python",
      placeholder: 'print("Olá Python")',
      hint: "Chame a função de impressão do Python passando o texto exatamente entre aspas simples ou duplas.",
      acceptedAnswers: ['print("Olá Python")', 'print("Ola Python")'],
      requiredPatterns: ["print\\s*\\(\\s*['\"]Ol[aá][,\\s!]*Python!?['\"]\\s*\\)"],
      caseInsensitive: true,
      sampleSolution: 'print("Olá Python")',
      explanation:
        "Perfeito! `print()` é o seu melhor amigo para inspecionar e exibir resultados em Python.",
    },
    {
      id: "py-1-4",
      type: "code-fill",
      prompt: "Qual será a saída do código Python abaixo?",
      language: "python",
      codeTemplate: `nome = "Lia"\nxp = 150\nprint(f"{nome} tem {xp} XP")`,
      options: [
        "{nome} tem {xp} XP",
        "Lia tem 150 XP",
        "nome tem xp XP",
        "Erro de sintaxe",
      ],
      correctIndex: 1,
      explanation:
        "O prefixo `f` antes das aspas cria uma f-string, substituindo `{nome}` e `{xp}` pelos valores das variáveis.",
    },
    {
      id: "py-1-5",
      type: "code-input",
      prompt:
        "Escreva um `print` com **f-string** exibindo `Olá, {nome}!` (usando a variável `nome`).",
      language: "python",
      placeholder: 'print(f"Olá, {nome}!")',
      hint: "Adicione a letra f colada antes da primeira aspa e coloque a variável dentro de chaves {}.",
      acceptedAnswers: ['print(f"Olá, {nome}!")', 'print(f"Ola, {nome}!")', 'print(f"Olá {nome}!")'],
      requiredPatterns: ["print\\s*\\(\\s*f['\"]Ol[aá],?\\s*\\{\\s*nome\\s*\\}!?['\"]\\s*\\)"],
      caseInsensitive: true,
      sampleSolution: 'print(f"Olá, {nome}!")',
      explanation:
        "Mandou muito bem! f-strings tornam a formatação de texto em Python super limpa e legível.",
    },
  ],

  "Tipos Primitivos (int, float, bool, str) e Conversão": [
    {
      id: "py-2-2",
      type: "multiple-choice",
      prompt: "Em Python, qual será o resultado de `\"10\" + \"5\"`?",
      language: "python",
      options: ["15", "\"105\"", "50", "TypeError"],
      correctIndex: 1,
      explanation:
        "Somar duas strings faz **concatenação** (junta os textos), gerando `\"105\"` em vez da soma numérica `15`.",
    },
    {
      id: "py-2-3",
      type: "code-input",
      prompt:
        "Converta a variável de texto `texto_idade` para número inteiro usando `int()` e guarde em `idade`.",
      language: "python",
      hint: "Atribua à variável idade o resultado de chamar a função de conversão para inteiro passando texto_idade.",
      acceptedAnswers: ["idade = int(texto_idade)"],
      requiredPatterns: ["\\bidade\\b\\s*=\\s*int\\s*\\(\\s*texto_idade\\s*\\)"],
      sampleSolution: "idade = int(texto_idade)",
      explanation:
        "Perfeito! `int()` faz o casting explícito de string numérica para inteiro.",
    },
    {
      id: "py-2-4",
      type: "multiple-choice",
      prompt: "Qual das opções representa um valor booleano válido em Python?",
      language: "python",
      options: ["true", "TRUE", "True", "\"True\""],
      correctIndex: 2,
      explanation:
        "Em Python, booleanos sempre começam com a primeira letra maiúscula: `True` e `False` (sem aspas).",
    },
    {
      id: "py-2-5",
      type: "code-input",
      prompt:
        "Escreva a chamada Python que descobre o tipo da variável `preco` (usando a função embutida `type`).",
      language: "python",
      hint: "Passe a variável preco como argumento da função embutida que inspeciona tipos em Python.",
      acceptedAnswers: ["type(preco)", "print(type(preco))"],
      requiredPatterns: ["type\\s*\\(\\s*preco\\s*\\)"],
      sampleSolution: "type(preco)",
      explanation:
        "Excelente! `type()` ajuda a depurar rapidamente se um dado veio como `str`, `int`, `float` ou `bool`.",
    },
  ],

  "Manipulando Textos (Fatiamento, len, strip e upper)": [
    {
      id: "py-3-2",
      type: "multiple-choice",
      prompt: "O que retorna `\"  devlearn  \".strip()` em Python?",
      language: "python",
      options: [
        "\"  devlearn  \"",
        "\"devlearn\"",
        "\"DEVLEARN\"",
        "[\"devlearn\"]",
      ],
      correctIndex: 1,
      explanation:
        "`.strip()` remove espaços extras (e quebras de linha) no início e no fim da string.",
    },
    {
      id: "py-3-3",
      type: "code-input",
      prompt:
        "Escreva a expressão Python que retorna o número de caracteres da variável `frase` usando `len()`.",
      language: "python",
      hint: "Passe a variável frase dentro dos parênteses da função embutida que mede comprimento.",
      acceptedAnswers: ["len(frase)", "print(len(frase))"],
      requiredPatterns: ["\\blen\\s*\\(\\s*frase\\s*\\)"],
      sampleSolution: "len(frase)",
      explanation:
        "Certo! `len()` funciona para strings, listas, tuplas e dicionários.",
    },
    {
      id: "py-3-4",
      type: "code-fill",
      prompt: "Qual é o resultado do fatiamento (slicing) abaixo?",
      language: "python",
      codeTemplate: `curso = "Python"\nprint(curso[0:3])`,
      options: ["Pyth", "Pyt", "yth", "P"],
      correctIndex: 1,
      explanation:
        "No slicing `[inicio:fim]`, o índice final é **exclusivo**: pega os índices 0 ('P'), 1 ('y') e 2 ('t') -> `\"Pyt\"`.",
    },
    {
      id: "py-3-5",
      type: "code-input",
      prompt:
        "Transforme o texto da variável `nome` para todas as letras MAIÚSCULAS usando o método `.upper()`.",
      language: "python",
      hint: "Chame .upper() na variável nome.",
      acceptedAnswers: ["nome.upper()", "print(nome.upper())", "nome = nome.upper()"],
      requiredPatterns: ["\\bnome\\.upper\\s*\\(\\s*\\)"],
      sampleSolution: "nome.upper()",
      explanation:
        "Boa! `.upper()` devolve uma nova string em maiúsculas sem alterar a original (strings são imutáveis).",
    },
  ],

  "Condições Aninhadas com if, elif e else": [
    {
      id: "py-4-2",
      type: "multiple-choice",
      prompt: "Em Python, qual palavra-chave substitui o `else if` de outras linguagens?",
      language: "python",
      options: ["elseif", "elif", "when", "otherwise"],
      correctIndex: 1,
      explanation:
        "Python usa `elif` (abreviação de `else if`) seguido de condição e dois-pontos `:`.",
    },
    {
      id: "py-4-3",
      type: "code-input",
      prompt:
        "Escreva a linha do `elif` em Python que verifica se `nota >= 5` (não esqueça dos dois-pontos `:`).",
      language: "python",
      hint: "Em Python não precisa de parênteses, mas o `:` no final é obrigatório!",
      acceptedAnswers: ["elif nota >= 5:", "elif (nota >= 5):"],
      requiredPatterns: ["\\belif\\b\\s*\\(?\\s*nota\\s*>=\\s*5\\s*\\)?\\s*:"],
      sampleSolution: "elif nota >= 5:",
      explanation:
        "Exato! O `:` inicia o bloco indentado pertencente ao `elif`.",
    },
    {
      id: "py-4-4",
      type: "multiple-choice",
      prompt: "Por que a indentação (espaços no começo da linha) é obrigatória em Python?",
      language: "python",
      options: [
        "É apenas estética, o Python ignora espaços",
        "Porque Python usa indentação em vez de chaves `{}` para definir quais linhas pertencem ao `if`/`elif`/`else`",
        "Para deixar o código mais lento",
        "Só é obrigatória em comentários",
      ],
      correctIndex: 1,
      explanation:
        "Em Python, indentação faz parte da sintaxe! Um erro de alinhamento gera `IndentationError`.",
    },
    {
      id: "py-4-5",
      type: "code-input",
      prompt:
        "Escreva uma condição `if` em Python verificando se `idade >= 18` E `tem_cnh` são verdadeiros (use `and` e `:`).",
      language: "python",
      hint: "Em Python o operador E é a palavra `and`.",
      acceptedAnswers: [
        "if idade >= 18 and tem_cnh:",
        "if idade >= 18 and tem_cnh == True:",
      ],
      requiredPatterns: ["\\bif\\b\\s*\\(?\\s*idade\\s*>=\\s*18\\s+and\\s+tem_cnh(?:\\s*==\\s*True)?\\s*\\)?\\s*:"],
      sampleSolution: "if idade >= 18 and tem_cnh:",
      explanation:
        "Lindíssimo! Python lê quase como inglês natural: `if idade >= 18 and tem_cnh:`.",
    },
  ],

  "Laço for + range() na Prática": [
    {
      id: "py-5-2",
      type: "multiple-choice",
      prompt: "Quais números são gerados por `range(1, 5)` em Python?",
      language: "python",
      options: ["1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5"],
      correctIndex: 1,
      explanation:
        "`range(inicio, fim)` inclui o `inicio` e para ANTES do `fim` (exclusivo), gerando 1, 2, 3 e 4.",
    },
    {
      id: "py-5-3",
      type: "code-input",
      prompt:
        "Escreva a linha de um laço `for` em Python que percorre `i` de `0` até `4` usando `range(5)`.",
      language: "python",
      hint: "Combine a estrutura for ... in com range(5) e lembre dos dois-pontos no final da linha.",
      acceptedAnswers: ["for i in range(5):", "for i in range(0, 5):"],
      requiredPatterns: ["\\bfor\\s+i\\s+in\\s+range\\s*\\(\\s*(?:0\\s*,\\s*)?5\\s*\\)\\s*:"],
      sampleSolution: "for i in range(5):",
      explanation:
        "Perfeito! `range(5)` gera exatamente 5 iterações: 0, 1, 2, 3 e 4.",
    },
    {
      id: "py-5-4",
      type: "code-fill",
      prompt: "O que o terceiro argumento de `range(0, 10, 2)` controla?",
      language: "python",
      codeTemplate: `for n in range(0, 10, 2):\n    print(n)`,
      options: [
        "O número de vezes que o print repete a mesma linha",
        "O passo (incremento): pula de 2 em 2 (0, 2, 4, 6, 8)",
        "Multiplica o final por 2",
        "Causa erro porque range só aceita 2 argumentos",
      ],
      correctIndex: 1,
      explanation:
        "O terceiro parâmetro é o `step` (passo). Pode até ser negativo (`-1`) para contagem regressiva!",
    },
    {
      id: "py-5-5",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de um `for` em Python para percorrer cada item `fruta` dentro da lista `frutas`.",
      language: "python",
      hint: "Use a sintaxe for <item> in <lista>: iterando diretamente sobre a lista.",
      acceptedAnswers: ["for fruta in frutas:"],
      requiredPatterns: ["\\bfor\\s+fruta\\s+in\\s+frutas\\s*:"],
      sampleSolution: "for fruta in frutas:",
      explanation:
        "Python puro! Iterar diretamente sobre elementos de uma lista é mais limpo e evita bugs de índice.",
    },
  ],

  "Laço while, Validação de Dados e break": [
    {
      id: "py-6-2",
      type: "multiple-choice",
      prompt: "O que a instrução `break` faz dentro de um laço `while` ou `for`?",
      language: "python",
      options: [
        "Pula apenas a iteração atual e continua o laço",
        "Encerra o laço imediatamente e segue o código após ele",
        "Reinicia o programa do começo",
        "Pausa o programa por 1 segundo",
      ],
      correctIndex: 1,
      explanation:
        "`break` interrompe o loop na hora! Já `continue` apenas pula para a próxima volta do laço.",
    },
    {
      id: "py-6-3",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de um laço infinito controlado (muito usado com `break`) em Python usando a condição sempre verdadeira.",
      language: "python",
      hint: "Lembre do T maiúsculo em True e dos dois-pontos no final.",
      acceptedAnswers: ["while True:"],
      requiredPatterns: ["\\bwhile\\s+True\\s*:"],
      sampleSolution: "while True:",
      explanation:
        "Show! O padrão `while True:` + `if condicao: break` é o jeito mais idiomático de validar entradas em Python.",
    },
    {
      id: "py-6-4",
      type: "multiple-choice",
      prompt: "Qual é a diferença entre `break` e `continue`?",
      language: "python",
      options: [
        "Não há diferença",
        "`break` sai do laço inteiro; `continue` pula o resto da iteração atual e vai para a próxima volta",
        "`continue` encerra o programa inteiro",
        "`break` só existe no `for`",
      ],
      correctIndex: 1,
      explanation:
        "Usamos `continue` para ignorar casos específicos sem abortar o restante do processamento do laço.",
    },
    {
      id: "py-6-5",
      type: "code-input",
      prompt:
        "Escreva um `while` em Python que continue repetindo enquanto `senha != \"1234\"`.",
      language: "python",
      placeholder: 'while senha != "1234":',
      hint: 'Use o operador != (diferente de) e termine com :',
      acceptedAnswers: ['while senha != "1234":', "while senha != '1234':"],
      requiredPatterns: ["\\bwhile\\s+senha\\s*!=\\s*['\"]1234['\"]\\s*:"],
      sampleSolution: 'while senha != "1234":',
      explanation:
        "Perfeito! Enquanto o usuário não acertar a senha, o laço continua pedindo novamente.",
    },
  ],

  "Tuplas e Listas: Mutabilidade, append e Slicing": [
    {
      id: "py-7-2",
      type: "multiple-choice",
      prompt: "Qual é a principal diferença entre uma **tupla** `(1, 2, 3)` e uma **lista** `[1, 2, 3]` em Python?",
      language: "python",
      options: [
        "Tuplas só aceitam textos",
        "Tuplas são imutáveis (não podem ser alteradas após criadas); listas são mutáveis",
        "Listas não suportam índice [0]",
        "Tuplas não podem ser percorridas com for",
      ],
      correctIndex: 1,
      explanation:
        "Use tuplas quando os dados forem fixos (como coordenadas ou dias da semana) e listas quando precisar adicionar/remover itens.",
    },
    {
      id: "py-7-3",
      type: "code-input",
      prompt:
        "Adicione o texto `\"Python\"` ao final da lista `skills` usando o método `.append()`.",
      language: "python",
      placeholder: 'skills.append("Python")',
      hint: "Use a notação de ponto na lista skills chamando o método que adiciona itens ao final com o texto entre aspas.",
      acceptedAnswers: ['skills.append("Python")', "skills.append('Python')"],
      requiredPatterns: ["\\bskills\\.append\\s*\\(\\s*['\"]Python['\"]\\s*\\)"],
      sampleSolution: 'skills.append("Python")',
      explanation:
        "Excelente! `.append()` modifica a lista no lugar, inserindo o novo elemento na última posição.",
    },
    {
      id: "py-7-4",
      type: "code-fill",
      prompt: "O que retorna `nums[-1]` para `nums = [10, 20, 30, 40]`?",
      language: "python",
      codeTemplate: `nums = [10, 20, 30, 40]\nprint(nums[-1])`,
      options: ["10", "40", "-1", "IndexError"],
      correctIndex: 1,
      explanation:
        "Índices negativos contam de trás para frente em Python: `-1` sempre retorna o último item da lista!",
    },
    {
      id: "py-7-5",
      type: "code-input",
      prompt:
        "Crie uma **tupla** chamada `cores` contendo `\"vermelho\"` e `\"azul\"` (use parênteses `()`).",
      language: "python",
      placeholder: 'cores = ("vermelho", "azul")',
      hint: "Em Python, tuplas são criadas colocando os elementos separados por vírgula dentro de parênteses.",
      acceptedAnswers: ['cores = ("vermelho", "azul")', "cores = ('vermelho', 'azul')"],
      requiredPatterns: ["\\bcores\\b\\s*=\\s*\\(\\s*['\"]vermelho['\"]\\s*,\\s*['\"]azul['\"]\\s*\\)"],
      caseInsensitive: true,
      sampleSolution: 'cores = ("vermelho", "azul")',
      explanation:
        "Perfeito! Parênteses definem tuplas imutáveis em Python.",
    },
  ],

  "Dicionários, .get() e List Comprehensions": [
    {
      id: "py-8-2",
      type: "multiple-choice",
      prompt: "Por que usar `usuario.get(\"bio\", \"Sem bio\")` é mais seguro do que `usuario[\"bio\"]`?",
      language: "python",
      options: [
        "Porque `.get()` apaga a chave automaticamente",
        "Porque `.get()` retorna o valor padrão em vez de lançar `KeyError` se a chave não existir",
        "Porque `usuario[\"bio\"]` não funciona em Python 3",
        "Porque `.get()` transforma o dicionário em lista",
      ],
      correctIndex: 1,
      explanation:
        "`.get(chave, padrao)` evita crashes inesperados com `KeyError` ao ler dados opcionais (como JSON de APIs).",
    },
    {
      id: "py-8-3",
      type: "code-input",
      prompt:
        "Acesse a chave `\"xp\"` do dicionário `dev` com segurança usando `.get()`, retornando `0` caso não exista.",
      language: "python",
      placeholder: 'dev.get("xp", 0)',
      hint: "Chame o método seguro de leitura no dicionário dev passando dois argumentos: a chave e o valor padrão.",
      acceptedAnswers: ['dev.get("xp", 0)', "dev.get('xp', 0)"],
      requiredPatterns: ["\\bdev\\.get\\s*\\(\\s*['\"]xp['\"]\\s*,\\s*0\\s*\\)"],
      sampleSolution: 'dev.get("xp", 0)',
      explanation:
        "Show! Se `\"xp\"` existir, devolve o valor dela; se não existir, devolve `0` sem erro.",
    },
    {
      id: "py-8-4",
      type: "code-fill",
      prompt: "O que produz a list comprehension abaixo?",
      language: "python",
      codeTemplate: `dobros = [n * 2 for n in [1, 2, 3]]`,
      options: ["[1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "6"],
      correctIndex: 1,
      explanation:
        "A list comprehension percorre cada `n` em `[1, 2, 3]` e constrói a nova lista com `n * 2`: `[2, 4, 6]`.",
    },
    {
      id: "py-8-5",
      type: "code-input",
      prompt:
        "Escreva uma **list comprehension** que gere os quadrados (`x * x` ou `x ** 2`) para cada `x` em `nums`.",
      language: "python",
      hint: "Abra colchetes, escreva a expressão do quadrado de x seguida de for x in nums.",
      acceptedAnswers: [
        "[x ** 2 for x in nums]",
        "[x * x for x in nums]",
        "quadrados = [x ** 2 for x in nums]",
        "quadrados = [x * x for x in nums]",
      ],
      requiredPatterns: ["\\[\\s*(?:x\\s*\\*\\*\\s*2|x\\s*\\*\\s*x)\\s+for\\s+x\\s+in\\s+nums\\s*\\]"],
      sampleSolution: "[x ** 2 for x in nums]",
      explanation:
        "Código super pythônico! Em uma linha você transformou a lista inteira com clareza.",
    },
  ],

  "Funções (def), Escopo e Tratamento de Erros (try/except)": [
    {
      id: "py-9-2",
      type: "multiple-choice",
      prompt: "O que uma função Python retorna automaticamente se não tiver a instrução `return`?",
      language: "python",
      options: ["0", "False", "None", "Erro de sintaxe"],
      correctIndex: 2,
      explanation:
        "Toda função sem `return` (ou com `return` vazio) devolve `None`.",
    },
    {
      id: "py-9-3",
      type: "code-input",
      prompt:
        "Escreva a linha de definição de uma função Python chamada `dobro` que recebe o parâmetro `n`.",
      language: "python",
      hint: "Use a palavra-chave def seguida do nome, parâmetros e dois-pontos.",
      acceptedAnswers: ["def dobro(n):", "def dobro(n): return n * 2"],
      requiredPatterns: ["\\bdef\\s+dobro\\s*\\(\\s*n\\s*\\)\\s*:"],
      sampleSolution: "def dobro(n):",
      explanation:
        "Exato! `def nome(parametros):` cria uma função reutilizável em Python.",
    },
    {
      id: "py-9-4",
      type: "multiple-choice",
      prompt: "Para que serve o bloco `try / except` em Python?",
      language: "python",
      options: [
        "Para repetir um código 10 vezes",
        "Para capturar exceções (erros em tempo de execução) e tratá-las sem travar o programa",
        "Para instalar bibliotecas externas",
        "Para comentar o código",
      ],
      correctIndex: 1,
      explanation:
        "Por exemplo, tentar `int(\"abc\")` dentro de `try` permite capturar `ValueError` no `except` e mostrar uma mensagem amigável.",
    },
    {
      id: "py-9-5",
      type: "code-input",
      prompt:
        "Escreva a cláusula `except` em Python para capturar especificamente o erro `ValueError`.",
      language: "python",
      hint: "Comece com except seguido do nome exato da exceção de valor inválido e termine com dois-pontos.",
      acceptedAnswers: ["except ValueError:", "except ValueError as e:"],
      requiredPatterns: ["\\bexcept\\s+ValueError(?:\\s+as\\s+\\w+)?\\s*:"],
      sampleSolution: "except ValueError:",
      explanation:
        "Boa prática de ouro! Capturar a exceção específica (`ValueError`) evita esconder outros bugs inesperados.",
    },
  ],

  // =========================================================================
  // TRILHA 3: JAVASCRIPT MODERNO / FUNDAMENTOS (9 lições)
  // =========================================================================
  "let, const e var na prática": [
    {
      id: "js-1-2",
      type: "multiple-choice",
      prompt: "Qual palavra-chave devemos usar por padrão no JavaScript moderno quando a variável NÃO será reatribuída?",
      language: "javascript",
      options: ["var", "const", "let", "global"],
      correctIndex: 1,
      explanation:
        "Usar `const` por padrão comunica intenção clara e evita reatribuições acidentais. Recorra a `let` apenas quando o valor precisar mudar.",
    },
    {
      id: "js-1-3",
      type: "code-input",
      prompt:
        "Declare uma constante chamada `plataforma` com o valor `\"DevLearn\"`.",
      language: "javascript",
      placeholder: 'const plataforma = "DevLearn";',
      hint: "Use a palavra-chave para constantes em JS, o nome da variável, = e o texto entre aspas.",
      acceptedAnswers: ['const plataforma = "DevLearn"', "const plataforma = 'DevLearn'"],
      requiredPatterns: ["\\bconst\\s+plataforma\\s*=\\s*['\"]DevLearn['\"]"],
      sampleSolution: 'const plataforma = "DevLearn";',
      explanation:
        "Perfeito! `const` cria uma referência constante com escopo de bloco.",
    },
    {
      id: "js-1-4",
      type: "code-fill",
      prompt: "O que acontece ao tentar reatribuir uma variável declarada com `const`?",
      language: "javascript",
      codeTemplate: `const taxa = 0.1;\ntaxa = 0.2;`,
      options: [
        "taxa vira 0.2 normalmente",
        "Lança TypeError: Assignment to constant variable",
        "taxa vira undefined",
        "O navegador ignora silenciosamente",
      ],
      correctIndex: 1,
      explanation:
        "Reatribuir uma `const` dispara um `TypeError` imediatamente em tempo de execução.",
    },
    {
      id: "js-1-5",
      type: "code-input",
      prompt:
        "Declare uma variável mutável `pontos` com valor inicial `0` usando `let`.",
      language: "javascript",
      hint: "Use a palavra-chave para variáveis mutáveis em JS atribuindo o número zero sem aspas.",
      acceptedAnswers: ["let pontos = 0"],
      requiredPatterns: ["\\blet\\s+pontos\\s*=\\s*0\\b"],
      sampleSolution: "let pontos = 0;",
      explanation:
        "Isso aí! Como `pontos` vai mudar ao longo do jogo, `let` é a escolha certa.",
    },
  ],

  "Tipos Primitivos e typeof": [
    {
      id: "js-2-2",
      type: "multiple-choice",
      prompt: "Qual é o resultado da peculiaridade histórica `typeof null` em JavaScript?",
      language: "javascript",
      options: ["\"null\"", "\"undefined\"", "\"object\"", "\"boolean\""],
      correctIndex: 2,
      explanation:
        "`typeof null` retorna `\"object\"` por um bug legado da primeira versão do JavaScript mantido por compatibilidade!",
    },
    {
      id: "js-2-3",
      type: "code-input",
      prompt:
        "Escreva a expressão JavaScript que retorna o tipo da variável `valor` usando `typeof`.",
      language: "javascript",
      hint: "Escreva o operador unário de inspeção de tipo antes do nome da variável.",
      acceptedAnswers: ["typeof valor", "typeof(valor)", "console.log(typeof valor)"],
      requiredPatterns: ["\\btypeof\\s*\\(?\\s*valor\\s*\\)?"],
      sampleSolution: "typeof valor",
      explanation:
        "Certo! `typeof` sempre devolve uma string descrevendo o tipo, como `\"string\"`, `\"number\"` ou `\"boolean\"`.",
    },
    {
      id: "js-2-4",
      type: "multiple-choice",
      prompt: "Qual é a diferença conceitual entre `undefined` e `null`?",
      language: "javascript",
      options: [
        "Nenhuma, ambos são gerados apenas por erro",
        "`undefined` indica variável declarada sem valor atribuído; `null` representa ausência intencional definida pelo dev",
        "`null` só existe para números",
        "`undefined` é o mesmo que 0",
      ],
      correctIndex: 1,
      explanation:
        "Quando você declara `let x;`, o JS define `undefined`. Quando você quer dizer 'intencionalmente vazio', você atribui `null`.",
    },
    {
      id: "js-2-5",
      type: "code-input",
      prompt:
        "Declare uma constante `ativo` recebendo o booleano `true`.",
      language: "javascript",
      hint: "Em JavaScript, booleanos são minúsculos: true e false.",
      acceptedAnswers: ["const ativo = true", "let ativo = true"],
      requiredPatterns: ["\\b(?:const|let)\\s+ativo\\s*=\\s*true\\b"],
      sampleSolution: "const ativo = true;",
      explanation:
        "Boa! Sem aspas e todo em minúsculas: `typeof ativo` será `\"boolean\"`.",
    },
  ],

  "Igualdade Estrita (== vs ===)": [
    {
      id: "js-3-2",
      type: "multiple-choice",
      prompt: "Por que o mercado recomenda usar sempre `===` e `!==` em JavaScript?",
      language: "javascript",
      options: [
        "Porque `==` foi removido do JavaScript",
        "Porque `===` compara valor E tipo sem fazer coerções implícitas surpreendentes",
        "Porque `===` é só para strings",
        "Porque `==` não funciona com números",
      ],
      correctIndex: 1,
      explanation:
        "`==` faz conversões automáticas estranhas (`0 == \"\"` é true!). Com `===`, `0 === \"\"` é `false`, evitando bugs difíceis.",
    },
    {
      id: "js-3-3",
      type: "code-input",
      prompt:
        "Escreva uma comparação estrita verificando se `codigo` é exatamente igual a `200`.",
      language: "javascript",
      hint: "Use três sinais de igual: ===",
      acceptedAnswers: ["codigo === 200", "if (codigo === 200)"],
      requiredPatterns: ["\\bcodigo\\s*===\\s*200\\b"],
      sampleSolution: "codigo === 200",
      explanation:
        "Perfeito! Só retorna `true` se `codigo` for o número `200` (e não a string `\"200\"`).",
    },
    {
      id: "js-3-4",
      type: "code-fill",
      prompt: "Qual será o resultado de `\"5\" !== 5`?",
      language: "javascript",
      codeTemplate: `console.log("5" !== 5);`,
      options: ["false", "true", "undefined", "5"],
      correctIndex: 1,
      explanation:
        "`!==` é a desigualdade estrita: como um é `string` e o outro é `number`, eles são diferentes -> `true`.",
    },
    {
      id: "js-3-5",
      type: "code-input",
      prompt:
        "Escreva a expressão que verifica com desigualdade estrita se `status` é diferente de `\"erro\"`.",
      language: "javascript",
      placeholder: 'status !== "erro"',
      hint: 'Use !== entre status e "erro".',
      acceptedAnswers: ['status !== "erro"', "status !== 'erro'"],
      requiredPatterns: ["\\bstatus\\s*!==\\s*['\"]erro['\"]"],
      sampleSolution: 'status !== "erro"',
      explanation:
        "Excelente! `!==` garante comparação segura de valor e tipo.",
    },
  ],

  "Condicionais e Operador Ternário": [
    {
      id: "js-4-2",
      type: "multiple-choice",
      prompt: "Qual é a sintaxe correta do operador ternário em JavaScript?",
      language: "javascript",
      options: [
        "condicao : valorSeTrue ? valorSeFalse",
        "condicao ? valorSeTrue : valorSeFalse",
        "if ? condicao : valor",
        "condicao ?? valorSeTrue : valorSeFalse",
      ],
      correctIndex: 1,
      explanation:
        "O ternário tem 3 partes: `condição ? resultado_verdadeiro : resultado_falso`.",
    },
    {
      id: "js-4-3",
      type: "code-input",
      prompt:
        "Use o operador ternário para atribuir a `status` o texto `\"Aprovado\"` se `nota >= 7`, senão `\"Reprovado\"`.",
      language: "javascript",
      placeholder: 'const status = nota >= 7 ? "Aprovado" : "Reprovado";',
      hint: "Siga o formato: condicao ? valorSeVerdadeiro : valorSeFalso com os textos entre aspas.",
      acceptedAnswers: [
        'const status = nota >= 7 ? "Aprovado" : "Reprovado"',
        'let status = nota >= 7 ? "Aprovado" : "Reprovado"',
        'nota >= 7 ? "Aprovado" : "Reprovado"',
      ],
      requiredPatterns: ["nota\\s*>=\\s*7\\s*\\?\\s*['\"]Aprovado['\"]\\s*:\\s*['\"]Reprovado['\"]"],
      caseInsensitive: true,
      sampleSolution: 'const status = nota >= 7 ? "Aprovado" : "Reprovado";',
      explanation:
        "Clean demais! O operador ternário é ótimo para atribuições condicionais simples em uma única expressão.",
    },
    {
      id: "js-4-4",
      type: "multiple-choice",
      prompt: "Qual dos valores abaixo NÃO é \"falsy\" em JavaScript?",
      language: "javascript",
      options: ["0", "\"\" (string vazia)", "null", "\"0\" (string com o caractere zero)"],
      correctIndex: 3,
      explanation:
        "Qualquer string não-vazia — inclusive `\"0\"` e `\"false\"` — é avaliada como **truthy**!",
    },
    {
      id: "js-4-5",
      type: "code-input",
      prompt:
        "Use o operador de coalescência nula (`??`) para usar `apelido` ou, se for `null`/`undefined`, o fallback `\"Visitante\"`.",
      language: "javascript",
      placeholder: 'const nome = apelido ?? "Visitante";',
      hint: "Coloque o operador de coalescência nula (dois pontos de interrogação) entre apelido e o texto padrão.",
      acceptedAnswers: [
        'apelido ?? "Visitante"',
        'const nome = apelido ?? "Visitante"',
        'let nome = apelido ?? "Visitante"',
      ],
      requiredPatterns: ["\\bapelido\\s*\\?\\?\\s*['\"]Visitante['\"]"],
      sampleSolution: 'const nome = apelido ?? "Visitante";',
      explanation:
        "Boa! Diferente de `||`, o `??` só ativa o fallback para `null` ou `undefined` (preservando `0` e `\"\"`).",
    },
  ],

  "Funções e Arrow Functions": [
    {
      id: "js-5-2",
      type: "multiple-choice",
      prompt: "Quando uma arrow function tem retorno implícito (sem precisar escrever `return`)?",
      language: "javascript",
      options: [
        "Quando usa chaves `{ ... }`",
        "Quando possui uma única expressão direta sem chaves, como `(x) => x * 2`",
        "Sempre, mesmo com múltiplas linhas",
        "Nunca, arrow functions sempre exigem `return`",
      ],
      correctIndex: 1,
      explanation:
        "Sem chaves `{}` o valor da expressão única é retornado automaticamente! Se abrir chaves, o `return` passa a ser obrigatório.",
    },
    {
      id: "js-5-3",
      type: "code-input",
      prompt:
        "Crie uma arrow function chamada `somar` que recebe `(a, b)` e retorna `a + b`.",
      language: "javascript",
      hint: "Declare com const, liste os dois parâmetros entre parênteses, use a seta => e retorne a soma.",
      acceptedAnswers: [
        "const somar = (a, b) => a + b",
        "const somar = (a, b) => { return a + b }",
      ],
      requiredPatterns: ["\\bconst\\s+somar\\s*=\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>\\s*(?:a\\s*\\+\\s*b|\\{\\s*return\\s+a\\s*\\+\\s*b\\s*;?\\s*\\})"],
      sampleSolution: "const somar = (a, b) => a + b;",
      explanation:
        "Show! Arrow functions deixam callbacks e funções puras muito mais concisas.",
    },
    {
      id: "js-5-4",
      type: "code-fill",
      prompt: "Qual é a saída do código abaixo com parâmetro padrão?",
      language: "javascript",
      codeTemplate: `const saudar = (nome = "Dev") => \`Olá, \${nome}!\`;\nconsole.log(saudar());`,
      options: ["Olá, undefined!", "Olá, Dev!", "Erro de argumento faltando", "Olá, nome!"],
      correctIndex: 1,
      explanation:
        "Como nenhum argumento foi passado, o parâmetro padrão `nome = \"Dev\"` entra em ação automaticamente.",
    },
    {
      id: "js-5-5",
      type: "code-input",
      prompt:
        "Escreva uma arrow function `dobrar` que recebe `n` e retorna `n * 2`.",
      language: "javascript",
      hint: "Declare com const, receba o parâmetro n, use a seta => e multiplique por 2.",
      acceptedAnswers: [
        "const dobrar = (n) => n * 2",
        "const dobrar = n => n * 2",
        "const dobrar = (n) => { return n * 2 }",
      ],
      requiredPatterns: ["\\bconst\\s+dobrar\\s*=\\s*\\(?\\s*n\\s*\\)?\\s*=>\\s*(?:n\\s*\\*\\s*2|2\\s*\\*\\s*n|\\{\\s*return\\s+(?:n\\s*\\*\\s*2|2\\s*\\*\\s*n)\\s*;?\\s*\\})"],
      sampleSolution: "const dobrar = (n) => n * 2;",
      explanation:
        "Perfeito! Simples, direto e legível.",
    },
  ],

  "Escopo e Closures Essenciais": [
    {
      id: "js-6-2",
      type: "multiple-choice",
      prompt: "O que é uma **closure** em JavaScript?",
      language: "javascript",
      options: [
        "Um comando para fechar a aba do navegador",
        "Uma função que 'lembra' e continua acessando variáveis do escopo externo onde foi criada, mesmo após a função externa terminar",
        "Um erro de memória",
        "Um sinônimo de `else`",
      ],
      correctIndex: 1,
      explanation:
        "Closures permitem criar estado privado (como contadores encapsulados) e fábricas de funções!",
    },
    {
      id: "js-6-3",
      type: "code-input",
      prompt:
        "Escreva uma arrow function sem parâmetros que incrementa e retorna `contador` usando pré-incremento (`++`).",
      language: "javascript",
      hint: "Comece com () => seguido do operador de pré-incremento aplicado à variável contador.",
      acceptedAnswers: [
        "() => ++contador",
        "return () => ++contador",
        "() => { contador++; return contador }",
        "() => { contador += 1; return contador }",
      ],
      requiredPatterns: ["\\(\\)\\s*=>\\s*(?:\\+\\+contador|\\{.*contador.*return\\s+contador.*\\})"],
      sampleSolution: "() => ++contador",
      explanation:
        "Excelente! Essa função interna captura `contador` via closure e mantém o valor vivo entre chamadas.",
    },
    {
      id: "js-6-4",
      type: "code-fill",
      prompt: "O que acontece ao tentar ler `segredo` fora do bloco `if`?",
      language: "javascript",
      codeTemplate: `if (true) {\n  const segredo = 42;\n}\nconsole.log(segredo);`,
      options: ["Imprime 42", "Imprime undefined", "Lança ReferenceError", "Imprime null"],
      correctIndex: 2,
      explanation:
        "`const` e `let` existem apenas dentro do bloco `{}` onde foram declarados. Fora dele, `segredo` não existe (`ReferenceError`).",
    },
    {
      id: "js-6-5",
      type: "code-input",
      prompt:
        "Escreva uma função fábrica `criarSaudacao` (arrow function) que recebe `prefixo` e retorna outra função `(nome) => ...`.",
      language: "javascript",
      placeholder: "const criarSaudacao = (prefixo) => (nome) => `${prefixo} ${nome}`;",
      hint: "Uma arrow function retornando outra arrow function: (prefixo) => (nome) => ...",
      acceptedAnswers: [
        "const criarSaudacao = (prefixo) => (nome) => `${prefixo} ${nome}`",
        'const criarSaudacao = (prefixo) => (nome) => prefixo + " " + nome',
      ],
      requiredPatterns: ["criarSaudacao\\s*=\\s*\\(?\\s*prefixo\\s*\\)?\\s*=>\\s*\\(?\\s*nome\\s*\\)?\\s*=>"],
      sampleSolution: "const criarSaudacao = (prefixo) => (nome) => `${prefixo} ${nome}`;",
      explanation:
        "Mandou ver! Esse padrão de função que retorna função (currying + closure) aparece o tempo todo em React e Node.js.",
    },
  ],

  "Transformando Dados com map, filter e reduce": [
    {
      id: "js-7-2",
      type: "multiple-choice",
      prompt: "Qual método de array usar quando você quer MANTER apenas os itens que passam em um teste (ex.: usuários ativos)?",
      language: "javascript",
      options: ["map", "filter", "push", "join"],
      correctIndex: 1,
      explanation:
        "`filter` retorna um novo array contendo apenas os elementos para os quais o callback retornou `true`.",
    },
    {
      id: "js-7-3",
      type: "code-input",
      prompt:
        "Use `.map()` no array `nums` para criar um novo array onde cada número `n` é multiplicado por `2`.",
      language: "javascript",
      hint: "Chame .map() no array passando uma arrow function que multiplica cada elemento n por 2.",
      acceptedAnswers: [
        "nums.map((n) => n * 2)",
        "nums.map(n => n * 2)",
        "const dobros = nums.map((n) => n * 2)",
        "const dobros = nums.map(n => n * 2)",
      ],
      requiredPatterns: ["\\bnums\\.map\\s*\\(\\s*\\(?\\s*n\\s*\\)?\\s*=>\\s*(?:n\\s*\\*\\s*2|2\\s*\\*\\s*n)\\s*\\)"],
      sampleSolution: "nums.map((n) => n * 2)",
      explanation:
        "Perfeito! `.map()` transforma 1-para-1 sem mutar o array original.",
    },
    {
      id: "js-7-4",
      type: "multiple-choice",
      prompt: "O que o método `.reduce()` recebe como segundo argumento (depois da função callback)?",
      language: "javascript",
      options: [
        "O tamanho máximo do array",
        "O valor inicial do acumulador (ex.: `0` para somas ou `{}` para agrupamentos)",
        "O nome da variável de retorno",
        "Nada, reduce só aceita 1 argumento",
      ],
      correctIndex: 1,
      explanation:
        "Passar o valor inicial (como `0`) garante segurança até quando o array está vazio!",
    },
    {
      id: "js-7-5",
      type: "code-input",
      prompt:
        "Use `.filter()` no array `idades` para manter apenas valores `i >= 18`.",
      language: "javascript",
      hint: "Chame .filter() no array passando uma arrow function que retorna verdadeiro para valores >= 18.",
      acceptedAnswers: [
        "idades.filter((i) => i >= 18)",
        "idades.filter(i => i >= 18)",
        "const maiores = idades.filter((i) => i >= 18)",
      ],
      requiredPatterns: ["\\bidades\\.filter\\s*\\(\\s*\\(?\\s*\\w+\\s*\\)?\\s*=>\\s*\\w+\\s*>=\\s*18\\s*\\)"],
      sampleSolution: "idades.filter((i) => i >= 18)",
      explanation:
        "Excelente! Combinar `.filter()`, `.map()` e `.reduce()` resolve 80% das manipulações de dados do dia a dia.",
    },
  ],

  "Desestruturação e Spread Operator": [
    {
      id: "js-8-2",
      type: "multiple-choice",
      prompt: "Por que usamos o spread operator `[...lista, novoItem]` em React e código imutável?",
      language: "javascript",
      options: [
        "Porque `.push()` não funciona em JavaScript",
        "Porque cria uma cópia rasa (novo array) sem mutar o array original",
        "Porque apaga todos os itens anteriores",
        "Porque ordena o array automaticamente",
      ],
      correctIndex: 1,
      explanation:
        "Criar um novo array/objeto com `...` mantém imutabilidade e permite que frameworks como React detectem mudanças de estado.",
    },
    {
      id: "js-8-3",
      type: "code-input",
      prompt:
        "Use desestruturação de objeto para extrair as propriedades `nome` e `xp` do objeto `user`.",
      language: "javascript",
      hint: "Coloque os nomes das propriedades entre chaves à esquerda do sinal de igual e o objeto à direita.",
      acceptedAnswers: [
        "const { nome, xp } = user",
        "const { xp, nome } = user",
        "let { nome, xp } = user",
      ],
      requiredPatterns: ["\\b(?:const|let)\\s*\\{\\s*(?:nome\\s*,\\s*xp|xp\\s*,\\s*nome)\\s*\\}\\s*=\\s*user\\b"],
      sampleSolution: "const { nome, xp } = user;",
      explanation:
        "Clean! Agora você tem `nome` e `xp` direto como constantes sem repetir `user.nome` e `user.xp`.",
    },
    {
      id: "js-8-4",
      type: "code-fill",
      prompt: "Qual é o valor final de `atualizado.xp`?",
      language: "javascript",
      codeTemplate: `const base = { nome: "Ana", xp: 100 };\nconst atualizado = { ...base, xp: 250 };`,
      options: ["100", "250", "350", "undefined"],
      correctIndex: 1,
      explanation:
        "Propriedades escritas DEPOIS do `...base` sobrescrevem as anteriores no novo objeto, deixando `atualizado.xp === 250` e `base.xp` intacto em `100`.",
    },
    {
      id: "js-8-5",
      type: "code-input",
      prompt:
        "Crie um novo array `todos` juntando os arrays `a` e `b` com spread operator (`...`).",
      language: "javascript",
      hint: "Abra um novo array com colchetes e espalhe os dois arrays usando três pontos (...) antes de cada um.",
      acceptedAnswers: [
        "const todos = [...a, ...b]",
        "let todos = [...a, ...b]",
        "[...a, ...b]",
      ],
      requiredPatterns: ["\\[\\s*\\.\\.\\.a\\s*,\\s*\\.\\.\\.b\\s*\\]"],
      sampleSolution: "const todos = [...a, ...b];",
      explanation:
        "Perfeito! O spread espalha os elementos de `a` e `b` dentro de um novo array combinado.",
    },
  ],

  "Promises e Async/Await": [
    {
      id: "js-9-2",
      type: "multiple-choice",
      prompt: "Onde a palavra-chave `await` pode ser usada?",
      language: "javascript",
      options: [
        "Dentro de qualquer função comum",
        "Dentro de uma função marcada com `async` (ou no topo de um módulo ES)",
        "Apenas dentro de laços `for`",
        "Apenas no arquivo CSS",
      ],
      correctIndex: 1,
      explanation:
        "`await` pausa a execução da função `async` até a Promise resolver, sem travar o restante da aplicação!",
    },
    {
      id: "js-9-3",
      type: "code-input",
      prompt:
        "Declare o cabeçalho de uma função assíncrona chamada `carregarDados` usando `async function`.",
      language: "javascript",
      hint: "Coloque async antes de function carregarDados()",
      acceptedAnswers: [
        "async function carregarDados()",
        "async function carregarDados() {",
        "const carregarDados = async () =>",
      ],
      requiredPatterns: ["(?:async\\s+function\\s+carregarDados\\s*\\(\\s*\\)|const\\s+carregarDados\\s*=\\s*async\\s*\\(\\s*\\)\\s*=>)"],
      sampleSolution: "async function carregarDados()",
      explanation:
        "Certo! Uma função `async` sempre retorna uma Promise automaticamente.",
    },
    {
      id: "js-9-4",
      type: "multiple-choice",
      prompt: "Como tratamos erros de uma Promise rejeitada quando estamos usando `async/await`?",
      language: "javascript",
      options: [
        "Com `if/else` simples",
        "Envolvendo o `await` em um bloco `try { ... } catch (err) { ... }`",
        "Não existe como tratar erros com async/await",
        "Usando `break`",
      ],
      correctIndex: 1,
      explanation:
        "Quando uma Promise falha (rejeita), `await` lança o erro como exceção, que é capturada com clareza pelo `catch`.",
    },
    {
      id: "js-9-5",
      type: "code-input",
      prompt:
        "Escreva a linha que aguarda `fetch(\"/api/users\")` usando `await` e salva na constante `res`.",
      language: "javascript",
      placeholder: 'const res = await fetch("/api/users");',
      hint: "Declare const res recebendo a palavra-chave de espera assíncrona antes da chamada fetch com a rota.",
      acceptedAnswers: [
        'const res = await fetch("/api/users")',
        "const res = await fetch('/api/users')",
      ],
      requiredPatterns: ["\\bconst\\s+res\\s*=\\s*await\\s+fetch\\s*\\(\\s*['\"]/api/users['\"]\\s*\\)"],
      sampleSolution: 'const res = await fetch("/api/users");',
      explanation:
        "Perfeito! Esse é literalmente o código que conecta o frontend às APIs no mundo real.",
    },
  ],
};
