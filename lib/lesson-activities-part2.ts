import type { LessonActivity } from "./lesson-content";

export const LESSON_ACTIVITIES_PART2: Record<string, LessonActivity[]> = {
  // =========================================================================
  // TRILHA 4: HTML & CSS NA PRÁTICA (6 lições)
  // =========================================================================
  "HTML Semântico: Esqueleto que o Google entende": [
    {
      id: "web-1-2",
      type: "multiple-choice",
      prompt: "Qual tag HTML deve ser usada para um botão que executa uma ação na página (como abrir um modal)?",
      language: "html",
      options: ["<div onclick='...'>", "<button>", "<span>", "<p>"],
      correctIndex: 1,
      explanation:
        "`<button>` já traz navegação por teclado (Tab/Enter/Space) e acessibilidade nativa para leitores de tela!",
    },
    {
      id: "web-1-3",
      type: "code-input",
      prompt:
        "Escreva uma tag de título principal `<h1>` contendo o texto `DevLearn`.",
      language: "html",
      placeholder: "<h1>DevLearn</h1>",
      hint: "Abra com <h1> e feche com </h1>.",
      acceptedAnswers: ["<h1>DevLearn</h1>"],
      requiredPatterns: ["<h1\\s*>\\s*DevLearn\\s*</h1>"],
      caseInsensitive: true,
      sampleSolution: "<h1>DevLearn</h1>",
      explanation:
        "Perfeito! Cada página deve ter um `<h1>` claro comunicando o assunto principal.",
    },
    {
      id: "web-1-4",
      type: "multiple-choice",
      prompt: "Qual tag semântica agrupa os links principais de navegação de um site?",
      language: "html",
      options: ["<nav>", "<aside>", "<footer>", "<section>"],
      correctIndex: 0,
      explanation:
        "`<nav>` sinaliza aos navegadores e tecnologias assistivas que aquele bloco contém links de navegação.",
    },
    {
      id: "web-1-5",
      type: "code-input",
      prompt:
        "Escreva um link HTML (`<a>`) apontando para `/trilhas` com o texto `Ver Trilhas`.",
      language: "html",
      placeholder: '<a href="/trilhas">Ver Trilhas</a>',
      hint: 'Use o atributo href="/trilhas" dentro da tag <a>.',
      acceptedAnswers: ['<a href="/trilhas">Ver Trilhas</a>'],
      requiredPatterns: ["<a\\s+href=['\"]/trilhas['\"]\\s*>\\s*Ver\\s+Trilhas\\s*</a>"],
      caseInsensitive: true,
      sampleSolution: '<a href="/trilhas">Ver Trilhas</a>',
      explanation:
        "Excelente! Use sempre `<a>` com `href` para navegação entre rotas e URLs.",
    },
  ],

  "Box Model: Margin, Border, Padding e Box-Sizing": [
    {
      id: "web-2-2",
      type: "multiple-choice",
      prompt: "Qual propriedade CSS cria espaçamento INTERNO entre o texto e a borda de um botão?",
      language: "css",
      options: ["margin", "padding", "outline", "z-index"],
      correctIndex: 1,
      explanation:
        "`padding` é o respiro interno (dentro da borda), enquanto `margin` é o afastamento externo entre caixas vizinhas.",
    },
    {
      id: "web-2-3",
      type: "code-input",
      prompt:
        "Escreva a declaração CSS que faz `width` incluir `padding` e `border` (valor `border-box`).",
      language: "css",
      placeholder: "box-sizing: border-box;",
      hint: "Use a propriedade box-sizing com valor border-box.",
      acceptedAnswers: ["box-sizing: border-box", "box-sizing: border-box;"],
      requiredPatterns: ["box-sizing\\s*:\\s*border-box"],
      caseInsensitive: true,
      sampleSolution: "box-sizing: border-box;",
      explanation:
        "Regra indispensável em todo projeto CSS moderno! Nunca mais layouts estourando por causa de padding.",
    },
    {
      id: "web-2-4",
      type: "multiple-choice",
      prompt: "Na ordem das camadas do Box Model de dentro para fora, qual é a sequência correta?",
      language: "css",
      options: [
        "Margin → Border → Padding → Conteúdo",
        "Conteúdo → Padding → Border → Margin",
        "Conteúdo → Margin → Border → Padding",
        "Border → Conteúdo → Padding → Margin",
      ],
      correctIndex: 1,
      explanation:
        "No centro fica o Conteúdo, depois Padding, depois Border e por fora de tudo a Margin.",
    },
    {
      id: "web-2-5",
      type: "code-input",
      prompt:
        "Escreva uma declaração CSS definindo `padding` de `16px` em todos os lados.",
      language: "css",
      placeholder: "padding: 16px;",
      hint: "padding: 16px;",
      acceptedAnswers: ["padding: 16px", "padding: 16px;"],
      requiredPatterns: ["padding\\s*:\\s*16px"],
      caseInsensitive: true,
      sampleSolution: "padding: 16px;",
      explanation:
        "Simples e direto! Um único valor no `padding` aplica nos 4 lados (topo, direita, baixo e esquerda).",
    },
  ],

  "Especificidade CSS: Quem vence a disputa?": [
    {
      id: "web-3-2",
      type: "multiple-choice",
      prompt: "Entre os seletores abaixo, qual tem MAIOR especificidade no CSS?",
      language: "css",
      options: ["p", ".destaque", "#titulo", "div p"],
      correctIndex: 2,
      explanation:
        "Um seletor de ID (`#titulo`) vale `(1, 0, 0)`, superando qualquer quantidade de classes `(0, 1, 0)` ou tags `(0, 0, 1)`.",
    },
    {
      id: "web-3-3",
      type: "code-input",
      prompt:
        "Escreva um seletor CSS de **classe** para estilizar todos os elementos com `class=\"card\"` (ex.: `.card { ... }` ou apenas `.card`).",
      language: "css",
      placeholder: ".card",
      hint: "Classes no CSS sempre começam com ponto (.).",
      acceptedAnswers: [".card", ".card {}"],
      requiredPatterns: ["\\.card\\b"],
      caseInsensitive: true,
      sampleSolution: ".card",
      explanation:
        "Perfeito! Usar classes reutilizáveis mantém a especificidade baixa e o CSS fácil de manter.",
    },
    {
      id: "web-3-4",
      type: "multiple-choice",
      prompt: "Quando duas regras CSS têm exatamente a MESMA especificidade, qual delas é aplicada?",
      language: "css",
      options: [
        "A primeira escrita no arquivo",
        "A última escrita no arquivo (efeito cascata)",
        "Nenhuma das duas",
        "A que tiver o nome mais curto",
      ],
      correctIndex: 1,
      explanation:
        "O 'C' de CSS significa Cascading (Cascata): em caso de empate de especificidade, vale a declaração que aparece por último.",
    },
    {
      id: "web-3-5",
      type: "code-input",
      prompt:
        "Escreva uma regra CSS que muda a cor do texto da classe `.alerta` para `red` (ex.: `.alerta { color: red; }`).",
      language: "css",
      placeholder: ".alerta { color: red; }",
      hint: "Use .alerta { color: red; }",
      acceptedAnswers: [".alerta { color: red; }", ".alerta { color: red }"],
      requiredPatterns: ["\\.alerta\\s*\\{\\s*color\\s*:\\s*red\\s*;?\\s*\\}"],
      caseInsensitive: true,
      sampleSolution: ".alerta { color: red; }",
      explanation:
        "Certinho! Regra clara, específica na medida certa e sem precisar de `!important`.",
    },
  ],

  "Flexbox sem Mistério: justify-content vs align-items": [
    {
      id: "web-4-2",
      type: "multiple-choice",
      prompt: "Em um container `display: flex` com direção padrão (`row`), qual propriedade alinha os itens HORIZONTALMENTE?",
      language: "css",
      options: ["align-items", "justify-content", "flex-wrap", "vertical-align"],
      correctIndex: 1,
      explanation:
        "`justify-content` sempre controla o **eixo principal** (horizontal em `row`, vertical em `column`).",
    },
    {
      id: "web-4-3",
      type: "code-input",
      prompt:
        "Escreva a declaração CSS que ativa o Flexbox em um elemento container.",
      language: "css",
      placeholder: "display: flex;",
      hint: "Use display: flex;",
      acceptedAnswers: ["display: flex", "display: flex;"],
      requiredPatterns: ["display\\s*:\\s*flex"],
      caseInsensitive: true,
      sampleSolution: "display: flex;",
      explanation:
        "Com `display: flex;`, todos os filhos diretos passam a ser flex items alinháveis com facilidade!",
    },
    {
      id: "web-4-4",
      type: "multiple-choice",
      prompt: "Qual valor de `justify-content` empurra o primeiro item para a esquerda e o último para a direita (muito usado em Navbars)?",
      language: "css",
      options: ["center", "space-between", "flex-start", "stretch"],
      correctIndex: 1,
      explanation:
        "`justify-content: space-between;` distribui o espaço livre entre os itens, colando as pontas nas extremidades.",
    },
    {
      id: "web-4-5",
      type: "code-input",
      prompt:
        "Escreva a declaração CSS para centralizar os itens no eixo transversal usando `align-items`.",
      language: "css",
      placeholder: "align-items: center;",
      hint: "Use align-items: center;",
      acceptedAnswers: ["align-items: center", "align-items: center;"],
      requiredPatterns: ["align-items\\s*:\\s*center"],
      caseInsensitive: true,
      sampleSolution: "align-items: center;",
      explanation:
        "A combinação `display: flex; justify-content: center; align-items: center;` é o jeito mais famoso de centralizar qualquer coisa!",
    },
  ],

  "CSS Grid: Layouts em 2 Dimensões": [
    {
      id: "web-5-2",
      type: "multiple-choice",
      prompt: "O que significa a unidade `1fr` no CSS Grid?",
      language: "css",
      options: [
        "1 pixel fixo",
        "1 fração do espaço disponível no grid",
        "1 frame por segundo",
        "100% da altura da tela",
      ],
      correctIndex: 1,
      explanation:
        "`fr` (fraction) divide automaticamente o espaço livre entre as colunas sem precisar fazer contas de porcentagem!",
    },
    {
      id: "web-5-3",
      type: "code-input",
      prompt:
        "Escreva a declaração CSS que ativa o CSS Grid em um container.",
      language: "css",
      placeholder: "display: grid;",
      hint: "Use display: grid;",
      acceptedAnswers: ["display: grid", "display: grid;"],
      requiredPatterns: ["display\\s*:\\s*grid"],
      caseInsensitive: true,
      sampleSolution: "display: grid;",
      explanation:
        "Perfeito! A partir de `display: grid;` você pode definir linhas e colunas simultaneamente.",
    },
    {
      id: "web-5-4",
      type: "multiple-choice",
      prompt: "Qual propriedade define o espaçamento entre linhas e colunas dentro de um Grid (ou Flex)?",
      language: "css",
      options: ["gap", "border-spacing", "padding-between", "margin-grid"],
      correctIndex: 0,
      explanation:
        "`gap` cria espaçamento limpo apenas ENTRE os itens, sem sobrar margem indesejada nas bordas externas.",
    },
    {
      id: "web-5-5",
      type: "code-input",
      prompt:
        "Defina 3 colunas iguais usando `grid-template-columns` com `repeat(3, 1fr)` (ou `1fr 1fr 1fr`).",
      language: "css",
      placeholder: "grid-template-columns: repeat(3, 1fr);",
      hint: "Use grid-template-columns: repeat(3, 1fr);",
      acceptedAnswers: [
        "grid-template-columns: repeat(3, 1fr)",
        "grid-template-columns: 1fr 1fr 1fr",
      ],
      requiredPatterns: ["grid-template-columns\\s*:\\s*(?:repeat\\s*\\(\\s*3\\s*,\\s*1fr\\s*\\)|1fr\\s+1fr\\s+1fr)"],
      caseInsensitive: true,
      sampleSolution: "grid-template-columns: repeat(3, 1fr);",
      explanation:
        "Excelente! Esse padrão cria galerias e vitrines de cards perfeitamente simétricas.",
    },
  ],

  "Mobile-First e Media Queries": [
    {
      id: "web-6-2",
      type: "multiple-choice",
      prompt: "Na abordagem **Mobile-First**, qual tipo de media query costumamos usar para adaptar o layout para telas maiores?",
      language: "css",
      options: [
        "@media (max-width: ...)",
        "@media (min-width: ...)",
        "@media (color: dark)",
        "@media (hover: none)",
      ],
      correctIndex: 1,
      explanation:
        "No Mobile-First, o CSS base já é feito para celular e usamos `@media (min-width: 768px)` para ir adicionando colunas em tablets e desktops.",
    },
    {
      id: "web-6-3",
      type: "code-input",
      prompt:
        "Escreva o cabeçalho de uma media query CSS para telas com largura mínima de `768px`.",
      language: "css",
      placeholder: "@media (min-width: 768px)",
      hint: "Use @media (min-width: 768px)",
      acceptedAnswers: [
        "@media (min-width: 768px)",
        "@media (min-width: 768px) {",
        "@media screen and (min-width: 768px)",
      ],
      requiredPatterns: ["@media\\s+(?:screen\\s+and\\s+)?\\(\\s*min-width\\s*:\\s*768px\\s*\\)"],
      caseInsensitive: true,
      sampleSolution: "@media (min-width: 768px)",
      explanation:
        "Certo! Tudo dentro desse bloco entra em vigor a partir de 768px (tablets e desktops).",
    },
    {
      id: "web-6-4",
      type: "multiple-choice",
      prompt: "Por que a tag `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` é essencial?",
      language: "html",
      options: [
        "Para deixar a fonte em negrito",
        "Para que celulares renderizem a página na largura real da tela em vez de dar zoom-out como se fosse desktop",
        "Para conectar ao banco de dados",
        "Para habilitar JavaScript",
      ],
      correctIndex: 1,
      explanation:
        "Sem a meta tag viewport, navegadores mobile simulam uma tela de ~980px e encolhem tudo, quebrando suas media queries!",
    },
    {
      id: "web-6-5",
      type: "code-input",
      prompt:
        "Escreva a declaração CSS que impede uma imagem de vazar da largura do container (`max-width: 100%`).",
      language: "css",
      placeholder: "max-width: 100%;",
      hint: "Use max-width: 100%;",
      acceptedAnswers: ["max-width: 100%", "max-width: 100%;"],
      requiredPatterns: ["max-width\\s*:\\s*100%"],
      caseInsensitive: true,
      sampleSolution: "max-width: 100%;",
      explanation:
        "Clássico da responsividade! `max-width: 100%; height: auto;` faz imagens se adaptarem suavemente a qualquer tela.",
    },
  ],

  // =========================================================================
  // TRILHA 5: GIT & GITHUB ESSENCIAL (6 lições)
  // =========================================================================
  "Os 3 Estados do Git: Working, Staging e Commit": [
    {
      id: "git-1-2",
      type: "multiple-choice",
      prompt: "Qual comando mostra quais arquivos foram modificados, quais estão na Staging Area e qual branch está ativa?",
      language: "bash",
      options: ["git list", "git status", "git check", "git info"],
      correctIndex: 1,
      explanation:
        "`git status` é o comando mais seguro e frequente do Git — use sempre antes de commitar!",
    },
    {
      id: "git-1-3",
      type: "code-input",
      prompt:
        "Digite o comando Git para enviar TODOS os arquivos alterados da pasta atual para a Staging Area.",
      language: "bash",
      placeholder: "git add .",
      hint: "Use git add . (ou git add -A).",
      acceptedAnswers: ["git add .", "git add -A", "git add --all"],
      requiredPatterns: ["^git\\s+add\\s+(?:\\.|-A|--all)$"],
      sampleSolution: "git add .",
      explanation:
        "Perfeito! `git add .` prepara as alterações na Staging Area (como montar a foto antes de clicar).",
    },
    {
      id: "git-1-4",
      type: "multiple-choice",
      prompt: "O que acontece se você rodar `git commit -m \"feat: tela\"` SEM ter rodado `git add` antes em um arquivo novo?",
      language: "bash",
      options: [
        "O arquivo novo é enviado automaticamente",
        "O arquivo novo fica de fora do commit porque ainda não estava na Staging Area",
        "O Git apaga o arquivo novo",
        "O Git envia direto pro GitHub",
      ],
      correctIndex: 1,
      explanation:
        "O commit só salva aquilo que foi explicitamente colocado na Staging Area via `git add`.",
    },
    {
      id: "git-1-5",
      type: "code-input",
      prompt:
        "Digite o comando Git para criar um commit com a mensagem `\"feat: inicio\"`.",
      language: "bash",
      placeholder: 'git commit -m "feat: inicio"',
      hint: 'Use git commit -m "feat: inicio"',
      acceptedAnswers: ['git commit -m "feat: inicio"', "git commit -m 'feat: inicio'"],
      requiredPatterns: ["^git\\s+commit\\s+-m\\s+['\"]feat:\\s*in[ií]cio['\"]$"],
      caseInsensitive: true,
      sampleSolution: 'git commit -m "feat: inicio"',
      explanation:
        "Show! Mensagens no padrão Conventional Commits (`feat:`, `fix:`, `docs:`) deixam o histórico profissional.",
    },
  ],

  "Branches: Desenvolvendo sem Quebrar a main": [
    {
      id: "git-2-2",
      type: "multiple-choice",
      prompt: "Por que criamos uma branch separada (ex.: `feat/login`) antes de desenvolver uma nova funcionalidade?",
      language: "bash",
      options: [
        "Para isolar o desenvolvimento sem quebrar o código estável da `main`",
        "Porque o Git só aceita 1 commit por branch",
        "Para deixar o computador mais rápido",
        "Porque a `main` não permite arquivos JavaScript",
      ],
      correctIndex: 0,
      explanation:
        "Branches permitem testar, errar e iterar à vontade enquanto a `main` permanece sempre pronta para produção.",
    },
    {
      id: "git-2-3",
      type: "code-input",
      prompt:
        "Digite o comando Git para criar E já trocar para uma nova branch chamada `feat/login`.",
      language: "bash",
      placeholder: "git checkout -b feat/login",
      hint: "Use git checkout -b feat/login ou git switch -c feat/login.",
      acceptedAnswers: ["git checkout -b feat/login", "git switch -c feat/login"],
      requiredPatterns: ["^git\\s+(?:checkout\\s+-b|switch\\s+-c)\\s+feat/login$"],
      sampleSolution: "git checkout -b feat/login",
      explanation:
        "Perfeito! Tanto `git checkout -b` quanto o moderno `git switch -c` criam e ativam a branch em um passo.",
    },
    {
      id: "git-2-4",
      type: "multiple-choice",
      prompt: "Qual comando lista todas as branches locais do seu repositório?",
      language: "bash",
      options: ["git branch", "git status", "git clone", "git init"],
      correctIndex: 0,
      explanation:
        "`git branch` exibe as branches locais e marca a atual com um asterisco `*`.",
    },
    {
      id: "git-2-5",
      type: "code-input",
      prompt:
        "Estando na branch `main`, digite o comando para trazer (mesclar) os commits da branch `feat/login` para a `main`.",
      language: "bash",
      placeholder: "git merge feat/login",
      hint: "Use git merge seguido do nome da branch.",
      acceptedAnswers: ["git merge feat/login"],
      requiredPatterns: ["^git\\s+merge\\s+feat/login$"],
      sampleSolution: "git merge feat/login",
      explanation:
        "Exato! `git merge feat/login` integra o trabalho da branch de feature na branch atual.",
    },
  ],

  "Inspecionando o Passado: git log e git diff": [
    {
      id: "git-3-2",
      type: "multiple-choice",
      prompt: "Qual comando exibe exatamente quais linhas foram adicionadas (`+`) ou removidas (`-`) antes de fazer `git add`?",
      language: "bash",
      options: ["git log", "git diff", "git push", "git branch"],
      correctIndex: 1,
      explanation:
        "`git diff` mostra linha a linha as mudanças pendentes no Working Directory!",
    },
    {
      id: "git-3-3",
      type: "code-input",
      prompt:
        "Digite o comando Git para ver o histórico de commits de forma resumida (1 commit por linha usando `--oneline`).",
      language: "bash",
      placeholder: "git log --oneline",
      hint: "Use git log --oneline",
      acceptedAnswers: ["git log --oneline"],
      requiredPatterns: ["^git\\s+log\\s+--oneline\\b"],
      sampleSolution: "git log --oneline",
      explanation:
        "Super útil! `git log --oneline` mostra o hash curto e a mensagem de cada commit de maneira limpa.",
    },
    {
      id: "git-3-4",
      type: "multiple-choice",
      prompt: "Como ver o diff dos arquivos que JÁ foram adicionados à Staging Area (`git add`)?",
      language: "bash",
      options: [
        "git diff --staged",
        "git log --staged",
        "git add --diff",
        "git status --lines",
      ],
      correctIndex: 0,
      explanation:
        "`git diff --staged` (ou `--cached`) permite revisar exatamente o que vai entrar no próximo commit.",
    },
    {
      id: "git-3-5",
      type: "code-input",
      prompt:
        "Digite o comando para comparar o que já está na Staging Area (`git diff --staged`).",
      language: "bash",
      placeholder: "git diff --staged",
      hint: "Use git diff --staged ou git diff --cached.",
      acceptedAnswers: ["git diff --staged", "git diff --cached"],
      requiredPatterns: ["^git\\s+diff\\s+(?:--staged|--cached)$"],
      sampleSolution: "git diff --staged",
      explanation:
        "Ótimo hábito de revisão antes de dar `git commit`!",
    },
  ],

  "Push, Pull e Fetch: Sincronizando com o GitHub": [
    {
      id: "git-4-2",
      type: "multiple-choice",
      prompt: "Qual é a diferença principal entre `git fetch` e `git pull`?",
      language: "bash",
      options: [
        "São exatamente idênticos",
        "`git fetch` apenas baixa as atualizações do remoto para inspecionar; `git pull` baixa E já faz merge na sua branch atual",
        "`git pull` envia código para o GitHub",
        "`git fetch` apaga commits locais",
      ],
      correctIndex: 1,
      explanation:
        "`git pull` equivale a um `git fetch` seguido automaticamente de `git merge`.",
    },
    {
      id: "git-4-3",
      type: "code-input",
      prompt:
        "Digite o comando Git para enviar os commits locais da branch `main` para o remoto `origin`.",
      language: "bash",
      placeholder: "git push origin main",
      hint: "Use git push origin main (ou git push -u origin main).",
      acceptedAnswers: ["git push origin main", "git push -u origin main", "git push"],
      requiredPatterns: ["^git\\s+push(?:\\s+-u)?(?:\\s+origin\\s+main)?$"],
      sampleSolution: "git push origin main",
      explanation:
        "Perfeito! Agora seus commits estão salvos na nuvem no GitHub.",
    },
    {
      id: "git-4-4",
      type: "multiple-choice",
      prompt: "Qual comando usamos para baixar um repositório inteiro do GitHub pela primeira vez para a nossa máquina?",
      language: "bash",
      options: ["git pull", "git clone <url>", "git push <url>", "git merge <url>"],
      correctIndex: 1,
      explanation:
        "`git clone` cria a pasta local, baixa todo o histórico e já configura o remoto `origin` automaticamente.",
    },
    {
      id: "git-4-5",
      type: "code-input",
      prompt:
        "Digite o comando para baixar e integrar as novidades da `main` do `origin` na sua máquina.",
      language: "bash",
      placeholder: "git pull origin main",
      hint: "Use git pull origin main (ou git pull).",
      acceptedAnswers: ["git pull origin main", "git pull"],
      requiredPatterns: ["^git\\s+pull(?:\\s+origin\\s+main)?$"],
      sampleSolution: "git pull origin main",
      explanation:
        "Mandou bem! Sempre dê `git pull` antes de começar uma nova tarefa para trabalhar em cima da versão mais recente.",
    },
  ],

  "Resolvendo Conflitos de Merge sem Pânico": [
    {
      id: "git-5-2",
      type: "multiple-choice",
      prompt: "Quando o Git gera um conflito de merge?",
      language: "bash",
      options: [
        "Sempre que duas pessoas trabalham no mesmo repositório",
        "Quando duas branches alteraram exatamente as mesmas linhas do mesmo arquivo e o Git precisa que um humano decida qual manter",
        "Quando você esquece o ponto e vírgula",
        "Sempre que você roda `git status`",
      ],
      correctIndex: 1,
      explanation:
        "Se cada dev editou arquivos ou trechos diferentes, o Git mescla sozinho! O conflito só ocorre quando há edição concorrente na mesma região.",
    },
    {
      id: "git-5-3",
      type: "code-input",
      prompt:
        "Se um merge deu conflito e você quer cancelar tudo e voltar ao estado anterior, qual comando você roda? (`git merge --abort`)",
      language: "bash",
      placeholder: "git merge --abort",
      hint: "Use git merge --abort",
      acceptedAnswers: ["git merge --abort"],
      requiredPatterns: ["^git\\s+merge\\s+--abort$"],
      sampleSolution: "git merge --abort",
      explanation:
        "Botão de emergência salvo na memória! `git merge --abort` cancela o merge em andamento com segurança.",
    },
    {
      id: "git-5-4",
      type: "multiple-choice",
      prompt: "Depois de editar o arquivo conflitante e remover os marcadores `<<<<<<<`, `=======` e `>>>>>>>`, qual é o próximo passo?",
      language: "bash",
      options: [
        "Rodar `git add <arquivo>` e depois `git commit` para finalizar o merge",
        "Apagar a pasta `.git`",
        "Rodar `git init` novamente",
        "Clonar o repositório do zero",
      ],
      correctIndex: 0,
      explanation:
        "`git add` avisa ao Git que o conflito foi resolvido, e `git commit` conclui o commit de merge!",
    },
    {
      id: "git-5-5",
      type: "code-input",
      prompt:
        "Após resolver o conflito no arquivo `index.js`, digite o comando para marcá-lo como resolvido na Staging Area.",
      language: "bash",
      placeholder: "git add index.js",
      hint: "Use git add index.js",
      acceptedAnswers: ["git add index.js", "git add ."],
      requiredPatterns: ["^git\\s+add\\s+(?:index\\.js|\\.)$"],
      sampleSolution: "git add index.js",
      explanation:
        "Exato! Depois disso basta rodar `git commit` e o conflito estará 100% resolvido.",
    },
  ],

  "Desfazendo Erros: git revert vs git reset": [
    {
      id: "git-6-2",
      type: "multiple-choice",
      prompt: "Por que `git revert` é muito mais seguro do que `git reset --hard` em uma branch compartilhada (`main`)?",
      language: "bash",
      options: [
        "Porque `git revert` cria um NOVO commit que desfaz o anterior sem reescrever o histórico já enviado aos colegas",
        "Porque `git revert` apaga o repositório no GitHub",
        "Porque `git reset` não funciona no Windows",
        "Não existe diferença entre os dois",
      ],
      correctIndex: 0,
      explanation:
        "Reescrever histórico já publicado quebra a cópia de toda a equipe. `git revert` mantém o histórico linear, auditável e seguro!",
    },
    {
      id: "git-6-3",
      type: "code-input",
      prompt:
        "Digite o comando seguro para desfazer o último commit (`HEAD`) criando um novo commit reverso.",
      language: "bash",
      placeholder: "git revert HEAD",
      hint: "Use git revert HEAD",
      acceptedAnswers: ["git revert HEAD"],
      requiredPatterns: ["^git\\s+revert\\s+HEAD$"],
      sampleSolution: "git revert HEAD",
      explanation:
        "Boa! `git revert HEAD` desfaz as alterações do último commit sem apagar o rastro do histórico.",
    },
    {
      id: "git-6-4",
      type: "multiple-choice",
      prompt: "O que faz `git reset --soft HEAD~1` em um commit LOCAL que ainda não foi enviado (`push`)?",
      language: "bash",
      options: [
        "Apaga todos os seus arquivos do disco permanentemente",
        "Desfaz o commit mas mantém suas alterações preservadas na Staging Area prontas para commitar de novo",
        "Envia o commit para o GitHub",
        "Cria uma nova branch",
      ],
      correctIndex: 1,
      explanation:
        "`--soft` desfaz apenas o commit mantendo todo o seu código intacto e staged — ótimo quando você esqueceu um arquivo ou errou a mensagem!",
    },
    {
      id: "git-6-5",
      type: "code-input",
      prompt:
        "Digite o comando para desfazer o último commit local mantendo as alterações na Staging Area (`git reset --soft HEAD~1`).",
      language: "bash",
      placeholder: "git reset --soft HEAD~1",
      hint: "Use git reset --soft HEAD~1",
      acceptedAnswers: ["git reset --soft HEAD~1", "git reset --soft HEAD^"],
      requiredPatterns: ["^git\\s+reset\\s+--soft\\s+HEAD(?:~1|\\^)$"],
      sampleSolution: "git reset --soft HEAD~1",
      explanation:
        "Excelente! Você sabe exatamente quando usar `revert` (público) e `reset --soft` (local).",
    },
  ],

  // =========================================================================
  // TRILHA 6: SQL & BANCO DE DADOS (6 lições)
  // =========================================================================
  "SELECT, WHERE e ORDER BY: Buscando o que importa": [
    {
      id: "sql-1-2",
      type: "multiple-choice",
      prompt: "Qual cláusula SQL é usada para FILTRAR apenas as linhas que atendem a uma condição?",
      language: "sql",
      options: ["ORDER BY", "WHERE", "LIMIT", "FROM"],
      correctIndex: 1,
      explanation:
        "`WHERE` filtra os registros antes de retorná-los (ex.: `WHERE xp >= 500`).",
    },
    {
      id: "sql-1-3",
      type: "code-input",
      prompt:
        "Escreva uma query SQL para selecionar as colunas `nome` e `xp` da tabela `users`.",
      language: "sql",
      placeholder: "SELECT nome, xp FROM users;",
      hint: "Use SELECT nome, xp FROM users",
      acceptedAnswers: ["SELECT nome, xp FROM users", "SELECT nome, xp FROM users;"],
      requiredPatterns: ["^SELECT\\s+nome\\s*,\\s*xp\\s+FROM\\s+users\\s*;?$"],
      caseInsensitive: true,
      sampleSolution: "SELECT nome, xp FROM users;",
      explanation:
        "Perfeito! Selecionar só as colunas necessárias (em vez de `SELECT *`) economiza rede e memória.",
    },
    {
      id: "sql-1-4",
      type: "multiple-choice",
      prompt: "Como ordenar um ranking do MAIOR XP para o MENOR XP em SQL?",
      language: "sql",
      options: [
        "ORDER BY xp ASC",
        "ORDER BY xp DESC",
        "SORT xp TOP",
        "GROUP BY xp MAX",
      ],
      correctIndex: 1,
      explanation:
        "`DESC` ordena em ordem decrescente (do maior para o menor); `ASC` é o padrão crescente.",
    },
    {
      id: "sql-1-5",
      type: "code-input",
      prompt:
        "Escreva uma query SQL que busca `nome` da tabela `users` onde `xp > 100` ordenado por `xp DESC`.",
      language: "sql",
      placeholder: "SELECT nome FROM users WHERE xp > 100 ORDER BY xp DESC;",
      hint: "Combine SELECT, FROM, WHERE xp > 100 e ORDER BY xp DESC.",
      acceptedAnswers: [
        "SELECT nome FROM users WHERE xp > 100 ORDER BY xp DESC",
        "SELECT nome FROM users WHERE xp > 100 ORDER BY xp DESC;",
      ],
      requiredPatterns: ["SELECT\\s+nome\\s+FROM\\s+users\\s+WHERE\\s+xp\\s*>\\s*100\\s+ORDER\\s+BY\\s+xp\\s+DESC"],
      caseInsensitive: true,
      sampleSolution: "SELECT nome FROM users WHERE xp > 100 ORDER BY xp DESC;",
      explanation:
        "Mandou muito bem! Você dominou a trinca fundamental do SQL: SELECT + WHERE + ORDER BY.",
    },
  ],

  "Agregações: COUNT, SUM, AVG e GROUP BY": [
    {
      id: "sql-2-2",
      type: "multiple-choice",
      prompt: "Qual função de agregação SQL calcula a MÉDIA aritmética de uma coluna numérica?",
      language: "sql",
      options: ["COUNT()", "SUM()", "AVG()", "MED()"],
      correctIndex: 2,
      explanation:
        "`AVG(coluna)` (de Average) calcula a média dos valores não-nulos da coluna.",
    },
    {
      id: "sql-2-3",
      type: "code-input",
      prompt:
        "Escreva uma query SQL que conta o total de registros na tabela `users` usando `COUNT(*)`.",
      language: "sql",
      placeholder: "SELECT COUNT(*) FROM users;",
      hint: "Use SELECT COUNT(*) FROM users;",
      acceptedAnswers: ["SELECT COUNT(*) FROM users", "SELECT COUNT(*) FROM users;"],
      requiredPatterns: ["SELECT\\s+COUNT\\s*\\(\\s*\\*\\s*\\)(?:\\s+AS\\s+\\w+)?\\s+FROM\\s+users"],
      caseInsensitive: true,
      sampleSolution: "SELECT COUNT(*) FROM users;",
      explanation:
        "Perfeito! `COUNT(*)` retorna rapidamente quantas linhas existem na tabela.",
    },
    {
      id: "sql-2-4",
      type: "multiple-choice",
      prompt: "Qual cláusula é usada para filtrar grupos DEPOIS que o `GROUP BY` já calculou `COUNT` ou `SUM`?",
      language: "sql",
      options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
      correctIndex: 1,
      explanation:
        "`WHERE` filtra linhas individuais ANTES do agrupamento; `HAVING` filtra grupos agregados DEPOIS do `GROUP BY`!",
    },
    {
      id: "sql-2-5",
      type: "code-input",
      prompt:
        "Escreva uma query que soma a coluna `valor` da tabela `pedidos` usando `SUM(valor)`.",
      language: "sql",
      placeholder: "SELECT SUM(valor) FROM pedidos;",
      hint: "Use SELECT SUM(valor) FROM pedidos;",
      acceptedAnswers: ["SELECT SUM(valor) FROM pedidos", "SELECT SUM(valor) FROM pedidos;"],
      requiredPatterns: ["SELECT\\s+SUM\\s*\\(\\s*valor\\s*\\)(?:\\s+AS\\s+\\w+)?\\s+FROM\\s+pedidos"],
      caseInsensitive: true,
      sampleSolution: "SELECT SUM(valor) FROM pedidos;",
      explanation:
        "Show! `SUM()` é a base de dashboards financeiros e relatórios de vendas.",
    },
  ],

  "Chaves Primárias, Estrangeiras e Integridade": [
    {
      id: "sql-3-2",
      type: "multiple-choice",
      prompt: "Qual restrição garante que uma Chave Primária (Primary Key) identifica cada linha de forma única?",
      language: "sql",
      options: [
        "Aceita valores duplicados e nulos",
        "É sempre única (UNIQUE) e nunca nula (NOT NULL)",
        "Só pode armazenar textos",
        "Muda de valor a cada SELECT",
      ],
      correctIndex: 1,
      explanation:
        "A Primary Key é o 'CPF' da linha na tabela: nunca se repete e nunca pode ser NULL.",
    },
    {
      id: "sql-3-3",
      type: "code-input",
      prompt:
        "Escreva a definição de coluna SQL para um `id` do tipo `INT` como chave primária (`id INT PRIMARY KEY`).",
      language: "sql",
      placeholder: "id INT PRIMARY KEY",
      hint: "Use id INT PRIMARY KEY (ou id SERIAL PRIMARY KEY).",
      acceptedAnswers: [
        "id INT PRIMARY KEY",
        "id INTEGER PRIMARY KEY",
        "id SERIAL PRIMARY KEY",
      ],
      requiredPatterns: ["\\bid\\s+(?:INT|INTEGER|SERIAL)\\s+PRIMARY\\s+KEY\\b"],
      caseInsensitive: true,
      sampleSolution: "id INT PRIMARY KEY",
      explanation:
        "Perfeito! Com `PRIMARY KEY`, o próprio banco impede duplicidade automaticamente.",
    },
    {
      id: "sql-3-4",
      type: "multiple-choice",
      prompt: "O que acontece se você tentar inserir um pedido com `user_id = 999` quando NÃO existe nenhum usuário com id 999 e há uma Foreign Key configurada?",
      language: "sql",
      options: [
        "O banco cria o usuário 999 sozinho",
        "O banco recusa o INSERT com erro de integridade referencial, evitando dados órfãos",
        "O banco salva mesmo assim sem avisar",
        "O banco apaga toda a tabela de pedidos",
      ],
      correctIndex: 1,
      explanation:
        "Foreign Keys blindam o banco contra registros órfãos que apontam para entidades inexistentes.",
    },
    {
      id: "sql-3-5",
      type: "code-input",
      prompt:
        "Escreva a restrição SQL para impedir que uma coluna `email` aceite valores repetidos (`email TEXT UNIQUE`).",
      language: "sql",
      placeholder: "email TEXT UNIQUE",
      hint: "Adicione a constraint UNIQUE na definição da coluna email.",
      acceptedAnswers: [
        "email TEXT UNIQUE",
        "email VARCHAR(255) UNIQUE",
        "email TEXT NOT NULL UNIQUE",
        "email TEXT UNIQUE NOT NULL",
      ],
      requiredPatterns: ["\\bemail\\s+(?:TEXT|VARCHAR(?:\\(\\d+\\))?)\\b.*\\bUNIQUE\\b"],
      caseInsensitive: true,
      sampleSolution: "email TEXT UNIQUE",
      explanation:
        "Excelente! A constraint `UNIQUE` protege contra contas duplicadas mesmo sob requisições simultâneas.",
    },
  ],

  "INNER JOIN vs LEFT JOIN na Prática": [
    {
      id: "sql-4-2",
      type: "multiple-choice",
      prompt: "Quando você quer listar TODOS os usuários — inclusive os que ainda NÃO fizeram nenhum pedido — qual JOIN deve usar?",
      language: "sql",
      options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "NO JOIN"],
      correctIndex: 1,
      explanation:
        "`LEFT JOIN` preserva todas as linhas da tabela da esquerda (`users`), preenchendo as colunas de `pedidos` com `NULL` quando não houver correspondência.",
    },
    {
      id: "sql-4-3",
      type: "code-input",
      prompt:
        "Complete a cláusula `INNER JOIN` ligando a tabela `pedidos p` com `users u` onde `p.user_id = u.id`.",
      language: "sql",
      placeholder: "INNER JOIN users u ON p.user_id = u.id",
      hint: "Use INNER JOIN users u ON p.user_id = u.id",
      acceptedAnswers: [
        "INNER JOIN users u ON p.user_id = u.id",
        "INNER JOIN users u ON u.id = p.user_id",
        "JOIN users u ON p.user_id = u.id",
      ],
      requiredPatterns: ["(?:INNER\\s+)?JOIN\\s+users(?:\\s+AS)?\\s+u\\s+ON\\s+(?:p\\.user_id\\s*=\\s*u\\.id|u\\.id\\s*=\\s*p\\.user_id)"],
      caseInsensitive: true,
      sampleSolution: "INNER JOIN users u ON p.user_id = u.id",
      explanation:
        "Perfeito! O `ON` diz ao banco exatamente qual chave estrangeira conecta as duas tabelas.",
    },
    {
      id: "sql-4-4",
      type: "multiple-choice",
      prompt: "Em um `LEFT JOIN users u LEFT JOIN pedidos p ON p.user_id = u.id`, como encontrar apenas os usuários que NUNCA fizeram um pedido?",
      language: "sql",
      options: [
        "WHERE p.id = 0",
        "WHERE p.id IS NULL",
        "WHERE p.id == null",
        "HAVING p.id = ''",
      ],
      correctIndex: 1,
      explanation:
        "Em SQL, nunca usamos `= NULL` — usamos `IS NULL`! Quem não teve match no LEFT JOIN vem com `p.id IS NULL`.",
    },
    {
      id: "sql-4-5",
      type: "code-input",
      prompt:
        "Escreva a cláusula `LEFT JOIN` unindo `pedidos` à esquerda (`users`) por `pedidos.user_id = users.id`.",
      language: "sql",
      placeholder: "LEFT JOIN pedidos ON pedidos.user_id = users.id",
      hint: "Use LEFT JOIN pedidos ON pedidos.user_id = users.id",
      acceptedAnswers: [
        "LEFT JOIN pedidos ON pedidos.user_id = users.id",
        "LEFT JOIN pedidos ON users.id = pedidos.user_id",
        "LEFT JOIN pedidos p ON p.user_id = u.id",
      ],
      requiredPatterns: ["LEFT\\s+JOIN\\s+pedidos(?:\\s+p)?\\s+ON\\s+(?:pedidos|p)\\.user_id\\s*=\\s*(?:users|u)\\.id|LEFT\\s+JOIN\\s+pedidos(?:\\s+p)?\\s+ON\\s+(?:users|u)\\.id\\s*=\\s*(?:pedidos|p)\\.user_id"],
      caseInsensitive: true,
      sampleSolution: "LEFT JOIN pedidos ON pedidos.user_id = users.id",
      explanation:
        "Excelente! Dominar INNER vs LEFT JOIN é um dos tópicos mais cobrados em entrevistas de backend.",
    },
  ],

  "Índices: Por que sua query ficou 100x mais rápida?": [
    {
      id: "sql-5-2",
      type: "multiple-choice",
      prompt: "Qual é o custo (trade-off) de criar índices em TODAS as colunas de uma tabela?",
      language: "sql",
      options: [
        "Nenhum custo, sempre deixa tudo mais rápido",
        "Consome mais espaço em disco e deixa escritas (`INSERT`, `UPDATE`, `DELETE`) mais lentas porque cada índice precisa ser atualizado",
        "Quebra o `SELECT`",
        "Impede o uso de `WHERE`",
      ],
      correctIndex: 1,
      explanation:
        "Índices aceleram leituras, mas custam espaço e tempo nas escritas. Crie índices estrategicamente nas colunas mais filtradas/ordenadas!",
    },
    {
      id: "sql-5-3",
      type: "code-input",
      prompt:
        "Escreva o comando SQL para criar um índice chamado `idx_users_email` na coluna `email` da tabela `users`.",
      language: "sql",
      placeholder: "CREATE INDEX idx_users_email ON users(email);",
      hint: "Use CREATE INDEX idx_users_email ON users(email);",
      acceptedAnswers: [
        "CREATE INDEX idx_users_email ON users(email)",
        "CREATE INDEX idx_users_email ON users (email)",
      ],
      requiredPatterns: ["CREATE\\s+INDEX\\s+idx_users_email\\s+ON\\s+users\\s*\\(\\s*email\\s*\\)"],
      caseInsensitive: true,
      sampleSolution: "CREATE INDEX idx_users_email ON users(email);",
      explanation:
        "Show! Agora buscas por `WHERE email = ...` usam a árvore B-Tree do índice em vez de varrer a tabela inteira (Full Table Scan).",
    },
    {
      id: "sql-5-4",
      type: "multiple-choice",
      prompt: "Qual comando PostgreSQL mostra o plano de execução de uma query para verificar se ela está usando o índice ou fazendo `Seq Scan`?",
      language: "sql",
      options: ["DEBUG", "EXPLAIN ANALYZE", "SHOW SPEED", "TRACE INDEX"],
      correctIndex: 1,
      explanation:
        "`EXPLAIN ANALYZE` revela o custo real, o tempo em milissegundos e se o banco usou `Index Scan` ou `Seq Scan`.",
    },
    {
      id: "sql-5-5",
      type: "code-input",
      prompt:
        "Escreva o comando para inspecionar o plano de execução da query `SELECT * FROM users WHERE email = 'a@b.com'` usando `EXPLAIN`.",
      language: "sql",
      placeholder: "EXPLAIN SELECT * FROM users WHERE email = 'a@b.com';",
      hint: "Basta colocar EXPLAIN (ou EXPLAIN ANALYZE) antes do SELECT.",
      acceptedAnswers: [
        "EXPLAIN SELECT * FROM users WHERE email = 'a@b.com'",
        "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'a@b.com'",
      ],
      requiredPatterns: ["^EXPLAIN\\s+(?:ANALYZE\\s+)?SELECT\\s+\\*\\s+FROM\\s+users\\s+WHERE\\s+email\\s*=\\s*['\"]a@b\\.com['\"]"],
      caseInsensitive: true,
      sampleSolution: "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'a@b.com';",
      explanation:
        "Perfeito! Otimização real sempre começa medindo com `EXPLAIN ANALYZE`.",
    },
  ],

  "SQL Injection e Queries Parametrizadas": [
    {
      id: "sql-6-2",
      type: "multiple-choice",
      prompt: "Por que concatenar entrada do usuário direto na string SQL (`\"... WHERE email = '\" + email + \"'\"`) é uma falha crítica?",
      language: "sql",
      options: [
        "Porque deixa a query em minúsculas",
        "Porque um atacante pode injetar comandos SQL como `' OR '1'='1` e vazar ou apagar todo o banco de dados",
        "Porque strings não suportam o símbolo +",
        "Não há risco se o site usar HTTPS",
      ],
      correctIndex: 1,
      explanation:
        "HTTPS protege o tráfego na rede, mas NÃO impede SQL Injection! A única defesa definitiva são queries parametrizadas.",
    },
    {
      id: "sql-6-3",
      type: "code-input",
      prompt:
        "Reescreva o filtro de email de forma segura usando placeholder parametrizado `$1` (PostgreSQL): `SELECT * FROM users WHERE email = $1`.",
      language: "sql",
      placeholder: "SELECT * FROM users WHERE email = $1;",
      hint: "Use $1 no lugar do valor concatenado (sem aspas ao redor do $1!).",
      acceptedAnswers: [
        "SELECT * FROM users WHERE email = $1",
        "SELECT * FROM users WHERE email = $1;",
        "SELECT * FROM users WHERE email = ?",
      ],
      requiredPatterns: ["SELECT\\s+\\*\\s+FROM\\s+users\\s+WHERE\\s+email\\s*=\\s*(?:\\$1|\\?)"],
      caseInsensitive: true,
      sampleSolution: "SELECT * FROM users WHERE email = $1;",
      explanation:
        "Excelente! Com `$1`, o driver do PostgreSQL trata o valor estritamente como DADO, nunca como comando SQL executável.",
    },
    {
      id: "sql-6-4",
      type: "multiple-choice",
      prompt: "Como ORMs modernos como o **Prisma** protegem contra SQL Injection por padrão?",
      language: "javascript",
      options: [
        "Eles usam queries parametrizadas (Prepared Statements) automaticamente em métodos como `findUnique` e `findMany`",
        "Eles proíbem qualquer consulta com `WHERE`",
        "Eles apagam todas as aspas do texto do usuário",
        "Eles não protegem contra SQL Injection",
      ],
      correctIndex: 0,
      explanation:
        "Prisma e drivers modernos separam a estrutura SQL dos parâmetros enviados pelo usuário, eliminando SQL Injection por construção.",
    },
    {
      id: "sql-6-5",
      type: "code-input",
      prompt:
        "Escreva uma consulta segura com Prisma buscando um usuário único pelo `email` usando `prisma.user.findUnique`.",
      language: "javascript",
      placeholder: "prisma.user.findUnique({ where: { email } })",
      hint: "Use prisma.user.findUnique({ where: { email } })",
      acceptedAnswers: [
        "prisma.user.findUnique({ where: { email } })",
        "prisma.user.findUnique({ where: { email: email } })",
        "await prisma.user.findUnique({ where: { email } })",
      ],
      requiredPatterns: ["prisma\\.user\\.findUnique\\s*\\(\\s*\\{\\s*where\\s*:\\s*\\{\\s*email(?:\\s*:\\s*\\w+)?\\s*\\}\\s*\\}\\s*\\)"],
      sampleSolution: "prisma.user.findUnique({ where: { email } })",
      explanation:
        "Perfeito! Seguro, tipado com TypeScript e imune a SQL Injection.",
    },
  ],
};
