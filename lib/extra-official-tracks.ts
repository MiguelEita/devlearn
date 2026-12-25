import { Difficulty } from "@prisma/client";
import { serializeLessonContent, type LessonContentPayload } from "./lesson-content";
import { buildEnrichedLessonPayload } from "./lesson-activities-catalog";

export interface OfficialTrackSeed {
  title: string;
  description: string;
  slug: string;
  modules: Array<{
    title: string;
    description: string;
    order: number;
    lessons: Array<{
      title: string;
      order: number;
      xpReward: number;
      difficulty: Difficulty;
      content: string;
    }>;
  }>;
}

function makeLesson(
  title: string,
  order: number,
  difficulty: Difficulty,
  payload: Omit<LessonContentPayload, "version">
) {
  const xpReward =
    difficulty === Difficulty.HARD ? 40 : difficulty === Difficulty.MEDIUM ? 25 : 15;
  return {
    title,
    order,
    xpReward,
    difficulty,
    content: serializeLessonContent(
      buildEnrichedLessonPayload(title, { version: 1, ...payload })
    ),
  };
}

export const EXTRA_OFFICIAL_TRACKS: OfficialTrackSeed[] = [
  // =========================================================================
  // TRILHA 4: HTML & CSS NA PRÁTICA
  // =========================================================================
  {
    title: "HTML & CSS na Prática",
    description:
      "Construa interfaces modernas do zero: HTML semântico, Box Model, Flexbox, Grid e responsividade para celular e desktop.",
    slug: "html-e-css-na-pratica",
    modules: [
      {
        title: "Módulo 1: Estrutura Semântica e Box Model",
        description: "Domine tags semânticas, seletores CSS e como cada elemento ocupa espaço na tela.",
        order: 1,
        lessons: [
          makeLesson("HTML Semântico: Esqueleto que o Google entende", 1, Difficulty.EASY, {
            theory: {
              summary:
                "Pense no HTML semântico como a planta de uma casa: em vez de chamar todo cômodo de 'caixa' (<div>), você nomeia cada área (<header>, <nav>, <main>, <article>, <footer>).",
              sections: [
                {
                  heading: "Por que evitar sopa de <div>?",
                  body: "Leitores de tela (acessibilidade) e buscadores (SEO) precisam saber onde fica o menu, o conteúdo principal e o rodapé. Tags semânticas comunicam intenção com clareza.",
                  code: {
                    language: "html",
                    snippet: `<header>\n  <nav><a href="/trilhas">Trilhas</a></nav>\n</header>\n<main>\n  <article>\n    <h1>Aprenda HTML Semântico</h1>\n    <p>Conteúdo principal da página.</p>\n  </article>\n</main>\n<footer>DevLearn • 2026</footer>`,
                  },
                },
              ],
              keyTakeaways: [
                "Use <main> uma única vez por página para o conteúdo central.",
                "Use <button> para ações e <a> para navegação entre URLs.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual tag HTML é a mais semântica para envolver o conteúdo principal único de uma página?",
              options: ["<div class='content'>", "<main>", "<section>", "<span>"],
              correctIndex: 1,
              explanation:
                "A tag <main> identifica semanticamente o conteúdo principal e exclusivo da página, ajudando leitores de tela e motores de busca.",
            },
          }),
          makeLesson("Box Model: Margin, Border, Padding e Box-Sizing", 2, Difficulty.EASY, {
            theory: {
              summary:
                "Todo elemento HTML é uma caixa retangular com 4 camadas: conteúdo no centro, padding (enchimento interno), border (borda) e margin (espaço externo).",
              sections: [
                {
                  heading: "O segredo do box-sizing: border-box",
                  body: "Por padrão (content-box), um card de width: 300px com padding: 20px vira 340px na tela e quebra o layout! Com box-sizing: border-box, padding e borda ficam INCLUÍDOS nos 300px.",
                  code: {
                    language: "css",
                    snippet: `* {\n  box-sizing: border-box;\n}\n\n.card {\n  width: 300px;\n  padding: 20px;\n  border: 2px solid #e05a47;\n  margin-bottom: 16px;\n}`,
                  },
                },
              ],
              keyTakeaways: [
                "Padding = respiro interno; Margin = distância entre caixas vizinhas.",
                "box-sizing: border-box evita surpresas de largura.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Com `box-sizing: border-box`, qual será a largura total renderizada de uma caixa com `width: 200px`, `padding: 16px` e `border: 2px solid`?",
              options: ["236px", "232px", "200px", "164px"],
              correctIndex: 2,
              explanation:
                "Com border-box, o navegador inclui o padding e a borda DENTRO dos 200px declarados, mantendo a largura total exatamente em 200px.",
            },
          }),
          makeLesson("Especificidade CSS: Quem vence a disputa?", 3, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Quando duas regras CSS miram o mesmo elemento, vence a mais específica: estilo inline > ID (#id) > classe (.classe) > tag (p).",
              sections: [
                {
                  heading: "Tabela de força dos seletores",
                  body: "Uma regra por #id vale (1,0,0), uma .classe vale (0,1,0) e uma tag vale (0,0,1). Em empate, vence a regra escrita por último no arquivo.",
                  code: {
                    language: "css",
                    snippet: `p { color: gray; }           /* 0,0,1 */\n.destaque { color: green; }  /* 0,1,0 */\n#aviso { color: coral; }     /* 1,0,0 -> vence! */`,
                  },
                },
              ],
              keyTakeaways: [
                "Prefira classes reutilizáveis em vez de IDs no CSS.",
                "Evite abusar de !important para não criar guerras de especificidade.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Um elemento `<p id='titulo' class='destaque'>` recebe as 3 regras abaixo. Qual cor será aplicada?",
              codeTemplate: `p { color: blue; }\n.destaque { color: green; }\n#titulo { color: red; }`,
              language: "css",
              options: ["blue", "green", "red", "preto padrão"],
              correctIndex: 2,
              explanation:
                "O seletor de ID (#titulo) tem especificidade maior que classe (.destaque) e tag (p), portanto a cor aplicada será red.",
            },
          }),
        ],
      },
      {
        title: "Módulo 2: Flexbox, Grid e Design Responsivo",
        description: "Alinhe elementos sem sofrimento e adapte sites para celular e desktop.",
        order: 2,
        lessons: [
          makeLesson("Flexbox sem Mistério: justify-content vs align-items", 1, Difficulty.EASY, {
            theory: {
              summary:
                "Flexbox organiza itens em uma dimensão (linha ou coluna). `justify-content` alinha no eixo principal e `align-items` no eixo cruzado.",
              sections: [
                {
                  heading: "Centralização perfeita em 3 linhas",
                  body: "Com `flex-direction: row` (padrão), `justify-content` controla horizontal e `align-items` controla vertical. Se mudar para `column`, os eixos se invertem!",
                  code: {
                    language: "css",
                    snippet: `.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n}`,
                  },
                },
              ],
              keyTakeaways: [
                "Use `gap` em vez de margin manual entre itens flex.",
                "Em `row`: justify = horizontal, align = vertical.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Em um container `display: flex` (com `flex-direction: row`), qual combinação coloca um item à esquerda e outro na extremidade direita, ambos centralizados verticalmente?",
              options: [
                "justify-content: center; align-items: space-between;",
                "justify-content: space-between; align-items: center;",
                "align-items: flex-end; justify-content: flex-start;",
                "float: left; float: right;",
              ],
              correctIndex: 1,
              explanation:
                "`justify-content: space-between` distribui nas extremidades horizontais e `align-items: center` centraliza no eixo vertical.",
            },
          }),
          makeLesson("CSS Grid: Layouts em 2 Dimensões", 2, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Enquanto Flexbox brilha em 1 direção (menus, botões), o CSS Grid brilha em grades de linhas e colunas como dashboards e galerias.",
              sections: [
                {
                  heading: "A unidade mágica `fr` e `repeat()`",
                  body: "A unidade `fr` divide o espaço restante em frações iguais. `repeat(3, 1fr)` cria 3 colunas perfeitamente proporcionais.",
                  code: {
                    language: "css",
                    snippet: `.galeria {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}`,
                  },
                },
              ],
              keyTakeaways: [
                "Grid = 2D (linhas + colunas); Flexbox = 1D.",
                "`repeat(auto-fit, minmax(220px, 1fr))` cria grades responsivas automáticas.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "O que faz a declaração `grid-template-columns: 1fr 2fr;` em um container CSS Grid?",
              options: [
                "Cria 2 linhas com altura fixa de 1px e 2px",
                "Cria 2 colunas onde a segunda ocupa o dobro da largura da primeira",
                "Esconde a primeira coluna no celular",
                "Centraliza todos os textos",
              ],
              correctIndex: 1,
              explanation:
                "1fr + 2fr = 3 frações: a primeira coluna recebe 1/3 do espaço disponível e a segunda recebe 2/3 (o dobro).",
            },
          }),
          makeLesson("Mobile-First e Media Queries", 3, Difficulty.HARD, {
            theory: {
              summary:
                "Mobile-First significa desenhar primeiro para telas pequenas (1 coluna) e usar `@media (min-width: ...)` para expandir em tablets e desktops.",
              sections: [
                {
                  heading: "Expandindo o grid conforme a tela cresce",
                  body: "Assim o celular carrega menos sobrescritas e o layout nunca estoura horizontalmente.",
                  code: {
                    language: "css",
                    snippet: `.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n}\n\n@media (min-width: 768px) {\n  .cards {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}`,
                  },
                },
              ],
              keyTakeaways: [
                "Mobile-First usa `min-width` para ir adicionando complexidade.",
                "Sempre teste em 360px de largura para evitar scroll horizontal.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Na abordagem Mobile-First, qual media query é usada para aplicar estilos apenas em telas com largura igual ou superior a 768px?",
              options: [
                "@media (max-width: 768px)",
                "@media (min-width: 768px)",
                "@media (width: 768px)",
                "@media (screen < 768px)",
              ],
              correctIndex: 1,
              explanation:
                "`min-width: 768px` ativa as regras a partir de 768px para cima, mantendo o estilo base enxuto para celulares.",
            },
          }),
        ],
      },
    ],
  },

  // =========================================================================
  // TRILHA 5: GIT & GITHUB ESSENCIAL
  // =========================================================================
  {
    title: "Git & GitHub Essencial",
    description:
      "Trabalhe como dev de equipe: commits limpos, branches, Pull Requests, resolução de conflitos e histórico sem dor de cabeça.",
    slug: "git-e-github-essencial",
    modules: [
      {
        title: "Módulo 1: Fluxo Local e Commits",
        description: "Entenda Working Directory, Staging Area e histórico de versões.",
        order: 1,
        lessons: [
          makeLesson("Os 3 Estados do Git: Working, Staging e Commit", 1, Difficulty.EASY, {
            theory: {
              summary:
                "Pense no Git como tirar fotos de um projeto: você arruma os arquivos na mesa (Working), escolhe o que entra na foto com `git add` (Staging) e bate a foto com `git commit`.",
              sections: [
                {
                  heading: "Fluxo diário de todo dev",
                  body: "`git status` mostra o que mudou, `git add` prepara os arquivos desejados e `git commit -m` grava o ponto na história com uma mensagem clara.",
                  code: {
                    language: "bash",
                    snippet: `git status\ngit add app/page.tsx\ngit commit -m "feat: adiciona barra de meta diária"`,
                  },
                },
              ],
              keyTakeaways: [
                "`git add` não salva no histórico ainda — apenas coloca na Staging Area.",
                "Use mensagens descritivas (feat:, fix:, refactor:).",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual comando coloca um arquivo modificado na Staging Area, preparando-o para o próximo commit?",
              options: ["git push", "git add", "git clone", "git init"],
              correctIndex: 1,
              explanation:
                "`git add` adiciona as alterações à Staging Area (área de preparação) antes de você confirmar a foto com `git commit`.",
            },
          }),
          makeLesson("Branches: Desenvolvendo sem Quebrar a main", 2, Difficulty.EASY, {
            theory: {
              summary:
                "Uma branch é um universo paralelo do seu código. Você cria uma branch para cada feature nova para nunca quebrar o código que já está no ar (`main`).",
              sections: [
                {
                  heading: "Criando e trocando de branch",
                  body: "O comando moderno `git switch -c nome-da-branch` (ou `git checkout -b`) cria uma nova branch e já muda para ela.",
                  code: {
                    language: "bash",
                    snippet: `git switch -c feat/loja-dev\n# ... edita arquivos e faz commits ...\ngit push -u origin feat/loja-dev`,
                  },
                },
              ],
              keyTakeaways: [
                "Nunca desenvolva features grandes direto na `main` em equipe.",
                "Nomes claros: `feat/login`, `fix/navbar-mobile`.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual comando cria uma nova branch chamada `fix/modal` e muda imediatamente para ela?",
              options: [
                "git branch fix/modal",
                "git switch -c fix/modal",
                "git merge fix/modal",
                "git pull fix/modal",
              ],
              correctIndex: 1,
              explanation:
                "`git switch -c fix/modal` (equivalente ao clássico `git checkout -b fix/modal`) cria a branch e já alterna o workspace para ela.",
            },
          }),
          makeLesson("Inspecionando o Passado: git log e git diff", 3, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Antes de commitar ou investigar um bug, `git diff` mostra linha por linha o que você alterou e `git log --oneline` resume o histórico.",
              sections: [
                {
                  heading: "Revisando seu próprio código antes do commit",
                  body: "Sempre rode `git diff` para conferir se não esqueceu um `console.log` ou uma senha no código!",
                  code: {
                    language: "bash",
                    snippet: `git diff\ngit log --oneline -n 5`,
                  },
                },
              ],
              keyTakeaways: [
                "`git diff` mostra alterações ainda não enviadas ao `git add`.",
                "`git diff --staged` mostra o que já está pronto para o commit.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual comando exibe um resumo compacto (1 linha por commit) do histórico recente do repositório?",
              options: [
                "git log --oneline",
                "git status --short",
                "git diff --summary",
                "git remote -v",
              ],
              correctIndex: 0,
              explanation:
                "`git log --oneline` lista cada commit com seu hash curto e título em uma única linha, facilitando muito a leitura do histórico.",
            },
          }),
        ],
      },
      {
        title: "Módulo 2: Colaboração no GitHub e Conflitos",
        description: "Pull Requests, Code Review, Merge e como resolver conflitos com calma.",
        order: 2,
        lessons: [
          makeLesson("Push, Pull e Fetch: Sincronizando com o GitHub", 1, Difficulty.EASY, {
            theory: {
              summary:
                "`git fetch` apenas baixa as novidades sem mexer nos seus arquivos; `git pull` baixa E já mescla na sua branch atual; `git push` envia seus commits locais pro GitHub.",
              sections: [
                {
                  heading: "Diferença crucial entre fetch e pull",
                  body: "Usar `git pull` antes de começar o dia evita divergências chatas quando colegas já atualizaram a `main`.",
                  code: {
                    language: "bash",
                    snippet: `git fetch origin\ngit pull origin main\ngit push origin feat/minha-feature`,
                  },
                },
              ],
              keyTakeaways: [
                "`pull` = `fetch` + `merge`.",
                "Puxe as novidades da `main` regularmente.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual é a diferença entre `git fetch` e `git pull`?",
              options: [
                "Não há diferença, são sinônimos exatos",
                "`git fetch` baixa referências remotas sem alterar sua branch atual; `git pull` baixa e já tenta integrar (merge/rebase)",
                "`git fetch` envia código ao GitHub e `git pull` apaga branches",
                "`git pull` só funciona em repositórios privados",
              ],
              correctIndex: 1,
              explanation:
                "`git fetch` é 100% seguro pois apenas atualiza o conhecimento local sobre o remoto, enquanto `git pull` também aplica as mudanças na sua branch atual.",
            },
          }),
          makeLesson("Resolvendo Conflitos de Merge sem Pânico", 2, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Conflito não é erro grave: acontece só quando duas pessoas editam a MESMA linha do mesmo arquivo e o Git pede para um humano decidir o resultado final.",
              sections: [
                {
                  heading: "Lendo os marcadores de conflito",
                  body: "Entre `<<<<<<< HEAD` e `=======` está o SEU código; entre `=======` e `>>>>>>>` está o código da outra branch. Basta editar deixando a versão correta, remover os marcadores e commitar.",
                  code: {
                    language: "javascript",
                    snippet: `<<<<<<< HEAD\nconst taxa = 0.05;\n=======\nconst taxa = 0.08;\n>>>>>>> origin/main`,
                  },
                },
              ],
              keyTakeaways: [
                "Sempre remova as linhas `<<<<<<<`, `=======` e `>>>>>>>`.",
                "Depois de resolver, rode `git add <arquivo>` e `git commit`.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Após editar manualmente um arquivo com conflito e remover os marcadores (`<<<<<<<`, `=======`, `>>>>>>>`), o que você deve fazer para concluir o merge?",
              options: [
                "Deletar a pasta .git",
                "Rodar `git add <arquivo>` e depois `git commit`",
                "Rodar apenas `git push --force`",
                "Reiniciar o computador",
              ],
              correctIndex: 1,
              explanation:
                "Marcar o arquivo como resolvido com `git add` e finalizar o merge com `git commit` completa o processo com segurança.",
            },
          }),
          makeLesson("Desfazendo Erros: git revert vs git reset", 3, Difficulty.HARD, {
            theory: {
              summary:
                "Em branches já enviadas para o time (`main`), prefira `git revert`: ele cria um NOVO commit desfazendo o anterior sem reescrever a história compartilhada.",
              sections: [
                {
                  heading: "Regra de ouro em produção",
                  body: "`git reset --hard` apaga commits da história local — se você já deu push em uma branch compartilhada, reescrever histórico quebra o repositório dos colegas. `git revert` é seguro e auditável!",
                  code: {
                    language: "bash",
                    snippet: `# Seguro em produção (cria novo commit inverso):\ngit revert a1b2c3d\n\n# Apenas local (antes do push):\ngit reset --soft HEAD~1`,
                  },
                },
              ],
              keyTakeaways: [
                "Já foi pra `main`? Use `git revert`!",
                "Só existe no seu PC ainda? `git reset` pode ser usado com cuidado.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Um commit com bug já foi enviado para a branch `main` usada por toda a equipe. Qual é a forma mais segura de desfazer esse commit sem reescrever o histórico compartilhado?",
              options: [
                "git reset --hard HEAD~1 && git push --force",
                "git revert <hash-do-commit>",
                "git rm -rf .",
                "git clean -fd",
              ],
              correctIndex: 1,
              explanation:
                "`git revert` gera um novo commit que aplica o inverso exato das mudanças problemáticas, mantendo o histórico íntegro para toda a equipe.",
            },
          }),
        ],
      },
    ],
  },

  // =========================================================================
  // TRILHA 6: SQL & BANCO DE DADOS
  // =========================================================================
  {
    title: "SQL & Banco de Dados",
    description:
      "Domine PostgreSQL na prática: SELECT, WHERE, ORDER BY, GROUP BY, JOINs e modelagem relacional usada no mercado.",
    slug: "sql-e-banco-de-dados",
    modules: [
      {
        title: "Módulo 1: Consultas Essenciais (SELECT e Filtros)",
        description: "Consulte, filtre e ordene dados reais em tabelas relacionais.",
        order: 1,
        lessons: [
          makeLesson("SELECT, WHERE e ORDER BY: Buscando o que importa", 1, Difficulty.EASY, {
            theory: {
              summary:
                "Uma tabela SQL é como uma planilha superpoderosa com linhas (registros) e colunas (campos). `SELECT` escolhe as colunas, `WHERE` filtra as linhas e `ORDER BY` ordena.",
              sections: [
                {
                  heading: "Buscando o Top 5 do ranking em SQL",
                  body: "Em vez de `SELECT *` (que traz colunas desnecessárias), especifique exatamente os campos que você precisa.",
                  code: {
                    language: "sql",
                    snippet: `SELECT username, weekly_xp\nFROM users\nWHERE is_banned = false\nORDER BY weekly_xp DESC\nLIMIT 5;`,
                  },
                },
              ],
              keyTakeaways: [
                "`DESC` ordena do maior para o menor; `ASC` do menor para o maior.",
                "`LIMIT` protege o banco evitando retornar milhões de linhas de uma vez.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual cláusula SQL é usada para filtrar quais linhas devem aparecer no resultado de um `SELECT`?",
              options: ["ORDER BY", "WHERE", "LIMIT", "FROM"],
              correctIndex: 1,
              explanation:
                "A cláusula `WHERE` aplica condições linha a linha para filtrar os registros retornados pela consulta.",
            },
          }),
          makeLesson("Agregações: COUNT, SUM, AVG e GROUP BY", 2, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Quer saber o faturamento total por categoria ou quantos alunos existem em cada trilha? `GROUP BY` agrupa linhas iguais e calcula resumos sobre cada grupo!",
              sections: [
                {
                  heading: "Agrupando vendas por categoria",
                  body: "Sempre que misturar uma coluna normal com uma função de agregação (`SUM`, `COUNT`), coloque a coluna normal no `GROUP BY`.",
                  code: {
                    language: "sql",
                    snippet: `SELECT categoria, COUNT(*) AS qtd, SUM(valor) AS total\nFROM vendas\nGROUP BY categoria\nHAVING SUM(valor) > 500;`,
                  },
                },
              ],
              keyTakeaways: [
                "`WHERE` filtra linhas ANTES de agrupar.",
                "`HAVING` filtra grupos DEPOIS do `GROUP BY`.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual cláusula deve ser usada para filtrar grupos JÁ agregados (por exemplo, mostrar apenas categorias cuja `SUM(valor) > 1000`)?",
              options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
              correctIndex: 1,
              explanation:
                "`WHERE` não pode usar funções de agregação como `SUM()`; para filtrar o resultado pós-agrupamento do `GROUP BY`, usamos `HAVING`.",
            },
          }),
          makeLesson("Chaves Primárias, Estrangeiras e Integridade", 3, Difficulty.EASY, {
            theory: {
              summary:
                "A Chave Primária (`PRIMARY KEY`) é o CPF único de cada linha. A Chave Estrangeira (`FOREIGN KEY`) é a ponte que conecta uma tabela à outra sem permitir dados órfãos.",
              sections: [
                {
                  heading: "Conectando Pedidos a Usuários",
                  body: "Com `FOREIGN KEY (user_id) REFERENCES users(id)`, o banco garante automaticamente que nenhum pedido aponte para um usuário inexistente.",
                  code: {
                    language: "sql",
                    snippet: `CREATE TABLE pedidos (\n  id UUID PRIMARY KEY,\n  user_id UUID NOT NULL REFERENCES users(id),\n  total_centavos INT NOT NULL\n);`,
                  },
                },
              ],
              keyTakeaways: [
                "PK = identificador único e não nulo da própria tabela.",
                "FK = referência verificada à PK de outra tabela.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual é o principal objetivo de uma Chave Estrangeira (`FOREIGN KEY`) em um banco relacional?",
              options: [
                "Ordenar a tabela em ordem alfabética",
                "Garantir integridade referencial conectando registros válidos entre tabelas",
                "Criptografar senhas automaticamente",
                "Duplicar os dados para gastar mais disco",
              ],
              correctIndex: 1,
              explanation:
                "A Foreign Key impõe integridade referencial, garantindo que todo relacionamento aponte para um registro que realmente existe na tabela referenciada.",
            },
          }),
        ],
      },
      {
        title: "Módulo 2: JOINs, Índices e Segurança",
        description: "Cruze tabelas, acelere queries lentas e blinde seu app contra SQL Injection.",
        order: 2,
        lessons: [
          makeLesson("INNER JOIN vs LEFT JOIN na Prática", 1, Difficulty.MEDIUM, {
            theory: {
              summary:
                "`INNER JOIN` traz apenas quem tem par nas duas tabelas. `LEFT JOIN` traz TODOS da tabela da esquerda, mesmo quem ainda não tem registro na direita (preenchendo com `NULL`).",
              sections: [
                {
                  heading: "Listando todos os usuários e seus posts (mesmo quem tem 0 posts)",
                  body: "Se usasse `INNER JOIN`, usuários novos sem posts sumiriam da lista! Com `LEFT JOIN`, eles continuam aparecendo.",
                  code: {
                    language: "sql",
                    snippet: `SELECT u.username, COUNT(p.id) AS total_posts\nFROM users u\nLEFT JOIN posts p ON p.author_id = u.id\nGROUP BY u.username;`,
                  },
                },
              ],
              keyTakeaways: [
                "INNER JOIN = interseção exata entre as tabelas.",
                "LEFT JOIN = mantém 100% da tabela à esquerda.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Você precisa listar TODOS os alunos cadastrados junto com a quantidade de certificados emitidos — incluindo alunos que ainda têm 0 certificados. Qual JOIN usar?",
              options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
              correctIndex: 1,
              explanation:
                "O `LEFT JOIN` preserva todos os alunos da tabela da esquerda mesmo quando não há nenhuma correspondência na tabela de certificados.",
            },
          }),
          makeLesson("Índices: Por que sua query ficou 100x mais rápida?", 2, Difficulty.MEDIUM, {
            theory: {
              summary:
                "Sem índice, o banco lê a tabela inteira linha por linha (Full Table Scan), como procurar um nome num livro sem sumário. Um índice funciona como o índice remissivo do livro!",
              sections: [
                {
                  heading: "Quando criar um índice?",
                  body: "Crie índices em colunas usadas frequentemente em `WHERE`, `JOIN` e `ORDER BY` (como `user_id` ou `created_at`). Mas não exagere: cada índice deixa `INSERT/UPDATE` um pouco mais lento.",
                  code: {
                    language: "sql",
                    snippet: `CREATE INDEX idx_posts_author_created\nON posts (author_id, created_at DESC);`,
                  },
                },
              ],
              keyTakeaways: [
                "Índices aceleram drasticamente `SELECT` com `WHERE` e `JOIN`.",
                "Trade-off: mais índices = leitura mais rápida, escrita ligeiramente mais custosa.",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual é o principal trade-off (custo) de criar índices demais em uma tabela com muitas escritas?",
              options: [
                "Os comandos SELECT ficam mais lentos",
                "Operações de escrita (INSERT/UPDATE/DELETE) ficam mais lentas e consomem mais espaço em disco",
                "O banco passa a apagar linhas antigas",
                "Chaves primárias deixam de funcionar",
              ],
              correctIndex: 1,
              explanation:
                "Cada índice precisa ser atualizado pelo banco sempre que uma linha é inserida, alterada ou removida, além de ocupar armazenamento extra.",
            },
          }),
          makeLesson("SQL Injection e Queries Parametrizadas", 3, Difficulty.HARD, {
            theory: {
              summary:
                "Concatenar input do usuário diretamente dentro de uma string SQL permite que um atacante injete comandos maliciosos (`' OR '1'='1`). A defesa definitiva são queries parametrizadas (como o Prisma faz!).",
              sections: [
                {
                  heading: "Jeito vulnerável vs Jeito blindado",
                  body: "Com parâmetros (`$1`), o banco separa estritamente CÓDIGO SQL de DADO — mesmo que o atacante digite `DROP TABLE`, o banco trata aquilo apenas como texto comum.",
                  code: {
                    language: "sql",
                    snippet: `-- NUNCA FAÇA ISSO (Vulnerável!):\n-- "SELECT * FROM users WHERE email = '" + email + "'"\n\n-- SEMPRE FAÇA ASSIM (Parametrizado):\nSELECT id, username FROM users WHERE email = $1;`,
                  },
                },
              ],
              keyTakeaways: [
                "Nunca concatene variáveis de usuário em strings SQL.",
                "Use sempre Prepared Statements / ORM parametrizado (Prisma).",
              ],
            },
            challenge: {
              type: "multiple-choice",
              prompt:
                "Qual prática previne efetivamente ataques de SQL Injection em consultas ao banco de dados?",
              options: [
                "Concatenar strings usando template literals `${input}`",
                "Usar consultas parametrizadas (Prepared Statements / placeholders $1)",
                "Esconder o nome da tabela no frontend",
                "Usar apenas letras maiúsculas no SQL",
              ],
              correctIndex: 1,
              explanation:
                "Consultas parametrizadas enviam o comando SQL e os valores separadamente ao SGBD, impedindo que a entrada do usuário altere a estrutura da query.",
            },
          }),
        ],
      },
    ],
  },
];
