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

export const EXTRA_OFFICIAL_TRACKS: SeedTrackDef[] = [
  {
    title: "TypeScript na Prática",
    description:
      "Escreva código seguro e auto-documentado com interfaces, union types, generics e utility types usados em projetos reais.",
    slug: "typescript-na-pratica",
    modules: [
      {
        title: "Módulo 1: Tipagem, Interfaces e Union Types",
        description: "Modele contratos claros para dados de API e componentes.",
        order: 1,
        lessons: [
          {
            title: "Interfaces vs Types e Propriedades Opcionais",
            order: 1,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "TypeScript valida o formato dos seus objetos em tempo de compilação antes mesmo do código rodar em produção.",
                sections: [
                  {
                    heading: "Definindo contratos com interface",
                    body: "Use `?` para campos opcionais e `readonly` para propriedades que não devem ser sobrescritas após a criação.",
                    code: {
                      language: "typescript",
                      snippet: `interface DevProfile {
  readonly id: string;
  username: string;
  bio?: string;
  xp: number;
}

const perfil: DevProfile = {
  id: "u_1",
  username: "devlearner",
  xp: 250,
};`,
                    },
                  },
                ],
                keyTakeaways: [
                  "`campo?: tipo` torna a propriedade opcional.",
                  "`readonly` evita mutações acidentais em IDs e chaves.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual sintaxe define corretamente a propriedade opcional `avatarUrl` do tipo string em uma interface TypeScript?",
                language: "typescript",
                codeTemplate: `interface User {\n  id: string;\n  // propriedade opcional aqui\n}`,
                options: [
                  "avatarUrl?: string;",
                  "optional avatarUrl: string;",
                  "avatarUrl: ?string;",
                  "avatarUrl: string = optional;",
                ],
                correctIndex: 0,
                explanation:
                  "Em TypeScript, o modificador `?` imediatamente após o nome da propriedade (`avatarUrl?: string`) indica que o campo é opcional.",
              },
            },
          },
          {
            title: "Union Types e Narrowing Seguro",
            order: 2,
            xpReward: 25,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Union types (`|`) restringem valores a um conjunto fechado de estados válidos, eliminando strings mágicas.",
                sections: [
                  {
                    heading: "Estados finitos com literais",
                    body: "Combinando union types com `if` ou `switch`, o compilador estreita (narrowing) automaticamente o tipo em cada ramo.",
                    code: {
                      language: "typescript",
                      snippet: `type TicketPriority = "P1" | "P2" | "P3";

function formatBadge(priority: TicketPriority): string {
  if (priority === "P1") return "Crítico";
  if (priority === "P2") return "Alto";
  return "Normal";
}`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Union de literais substitui strings soltas com autocomplete total.",
                  "Use `typeof` ou `in` para fazer narrowing de tipos em tempo de execução.",
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Dado `type Status = 'open' | 'done';`, o que acontece se você atribuir `const s: Status = 'pending';`?",
                language: "typescript",
                codeTemplate: `type Status = "open" | "done";\nconst s: Status = "pending";`,
                options: [
                  "O TypeScript aceita normalmente e converte para 'open'",
                  "O compilador acusa erro de tipo porque 'pending' não pertence ao union",
                  "Funciona apenas se usar let em vez de const",
                  "Retorna undefined em runtime sem erro de compilação",
                ],
                correctIndex: 1,
                explanation:
                  "Union types restringem o valor exclusivamente aos literais declarados (`'open'` ou `'done'`). Qualquer outra string gera erro de compilação.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 2: Generics e Utility Types",
        description: "Reaproveite tipos com segurança usando Generics, Pick, Omit e Partial.",
        order: 2,
        lessons: [
          {
            title: "Funções Genéricas na Prática",
            order: 1,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Generics (`<T>`) permitem escrever funções e wrappers reutilizáveis preservando o tipo exato de entrada e saída.",
                sections: [
                  {
                    heading: "Preservando o tipo sem usar any",
                    body: "Diferente de `any`, um parâmetro genérico `<T>` captura o tipo passado na chamada e garante autocomplete no retorno.",
                    code: {
                      language: "typescript",
                      snippet: `function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const num = firstItem([10, 20, 30]); // inferido como number | undefined
const nome = firstItem(["Ana", "Bia"]); // inferido como string | undefined`,
                    },
                  },
                ],
                keyTakeaways: [
                  "Evite `any` — use `<T>` para manter a inferência de tipos.",
                  "Você pode restringir `<T extends { id: string }>` quando precisar acessar propriedades.",
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual é o tipo inferido de `resultado` ao chamar `wrapValue(42)`?",
                language: "typescript",
                codeTemplate: `function wrapValue<T>(value: T): { data: T } {\n  return { data: value };\n}\nconst resultado = wrapValue(42);`,
                options: [
                  "{ data: any }",
                  "{ data: number }",
                  "{ data: string }",
                  "number[]",
                ],
                correctIndex: 1,
                explanation:
                  "O TypeScript infere `T = number` a partir do argumento `42`, portanto o retorno tem o tipo exato `{ data: number }`.",
              },
            },
          },
          {
            title: "Partial, Pick e Omit em DTOs de API",
            order: 2,
            xpReward: 35,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Utility Types transformam interfaces existentes em novos formatos (como payloads de atualização PATCH ou respostas públicas sem senha).",
                sections: [
                  {
                    heading: "Removendo campos sensíveis com Omit",
                    body: "Use `Omit<User, 'passwordHash'>` para respostas públicas de API e `Partial<User>` para atualizações parciais.",
                    code: {
                      language: "typescript",
                      snippet: `interface User {
  id: string;
  email: string;
  passwordHash: string;
}

type PublicUser = Omit<User, "passwordHash">;
type UpdateUserPayload = Partial<Pick<User, "email">>;`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual Utility Type cria um novo tipo baseado em `User` removendo apenas o campo `passwordHash`?",
                options: [
                  "Pick<User, 'passwordHash'>",
                  "Omit<User, 'passwordHash'>",
                  "Partial<User, 'passwordHash'>",
                  "Required<User>",
                ],
                correctIndex: 1,
                explanation:
                  "`Omit<T, K>` constrói um tipo copiando todas as propriedades de `T` exceto as chaves listadas em `K`.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 3: TypeScript no Mundo Real",
        description: "Discriminated Unions e tipagem estrita em respostas assíncronas.",
        order: 3,
        lessons: [
          {
            title: "Discriminated Unions para Estados de Requisição",
            order: 1,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Discriminated Unions usam uma propriedade comum (como `status`) para tornar estados impossíveis irrepresentáveis.",
                sections: [
                  {
                    heading: "Modelando loading, success e error",
                    body: "Em vez de 3 booleanos soltos que podem conflitar, use uma união discriminada pela chave `status`.",
                    code: {
                      language: "typescript",
                      snippet: `type ApiState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: T };`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Por que Discriminated Unions são preferíveis a `{ loading: boolean; error?: string; data?: T }`?",
                options: [
                  "Porque eliminam estados contraditórios (ex: loading=true e error preenchido ao mesmo tempo)",
                  "Porque reduzem o tamanho do JSON salvo no PostgreSQL",
                  "Porque permitem ignorar checagem de null",
                  "Porque funcionam apenas sem strict mode",
                ],
                correctIndex: 0,
                explanation:
                  "Com uma união discriminada por `status`, o compilador garante que `data` só existe em `'success'` e `message` só existe em `'error'`.",
              },
            },
          },
          {
            title: "unknown vs any em Catch e JSON.parse",
            order: 2,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Prefira `unknown` em vez de `any` para entradas externas: `unknown` obriga você a validar o tipo antes de usar o valor.",
                sections: [
                  {
                    heading: "Tratando erros em blocos catch",
                    body: "No TypeScript estrito, o parâmetro `err` do `catch` tem tipo `unknown`. Valide com `err instanceof Error` antes de ler `err.message`.",
                    code: {
                      language: "typescript",
                      snippet: `try {
  JSON.parse("invalido");
} catch (err: unknown) {
  const msg = err instanceof Error ? err.message : "Erro desconhecido";
  console.error(msg);
}`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual é a principal diferença entre `unknown` e `any` em TypeScript?",
                options: [
                  "`unknown` exige validação/narrowing antes de chamar métodos ou acessar propriedades, enquanto `any` desliga a checagem de tipos",
                  "`unknown` só aceita números e strings",
                  "`any` é mais seguro que `unknown` em produção",
                  "Não há nenhuma diferença entre eles",
                ],
                correctIndex: 0,
                explanation:
                  "`unknown` é o tipo seguro para valores dinâmicos: você pode atribuir qualquer coisa a ele, mas precisa provar seu tipo antes de operá-lo.",
              },
            },
          },
        ],
      },
    ],
  },
  {
    title: "Python para Dados & Automação",
    description:
      "Aprenda Python moderno do zero até estruturas de dados, list comprehensions e scripts práticos para análise de dados.",
    slug: "python-para-dados",
    modules: [
      {
        title: "Módulo 1: Sintaxe Limpa e Coleções",
        description: "Domine listas, dicionários, f-strings e fatiamento (slicing).",
        order: 1,
        lessons: [
          {
            title: "Listas, Slicing e f-strings",
            order: 1,
            xpReward: 15,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Python se destaca pela legibilidade: f-strings formatam texto de forma direta e slicing extrai fatias de listas em uma linha.",
                sections: [
                  {
                    heading: "Fatiamento de listas",
                    body: "A sintaxe `lista[inicio:fim]` inclui `inicio` e exclui `fim`. Índices negativos contam a partir do final.",
                    code: {
                      language: "python",
                      snippet: `notas = [7.5, 8.0, 9.2, 10.0]
top_duas = notas[-2:]  # [9.2, 10.0]
print(f"Maior nota: {max(notas):.1f}")`,
                    },
                  },
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "O que a expressão `nums[1:3]` retorna em Python?",
                language: "python",
                codeTemplate: `nums = [10, 20, 30, 40]\nresultado = nums[1:3]`,
                options: ["[10, 20, 30]", "[20, 30]", "[20, 30, 40]", "[10, 20]"],
                correctIndex: 1,
                explanation:
                  "Em Python, o índice inicial (1 -> 20) é inclusivo e o índice final (3 -> 40) é exclusivo, retornando `[20, 30]`.",
              },
            },
          },
          {
            title: "Dicionários e Método .get()",
            order: 2,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Dicionários armazenam pares chave-valor com busca O(1). Use `.get(chave, padrao)` para evitar `KeyError`.",
                sections: [
                  {
                    heading: "Acesso seguro com .get()",
                    body: "Acessar `dados['chave']` lança erro se a chave não existir; `.get('chave', 0)` devolve um fallback limpo.",
                    code: {
                      language: "python",
                      snippet: `usuario = {"nome": "Mariana", "xp": 290}
streak = usuario.get("streak", 0)
print(f"Streak atual: {streak}")`,
                    },
                  },
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Qual valor será atribuído a `pontos` no código abaixo?",
                language: "python",
                codeTemplate: `perfil = {"user": "ana"}\npontos = perfil.get("xp", 50)`,
                options: ["None", "KeyError", "50", '"xp"'],
                correctIndex: 2,
                explanation:
                  "Como a chave `'xp'` não existe no dicionário `perfil`, `.get('xp', 50)` retorna o valor padrão `50` sem lançar exceção.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 2: List Comprehensions e Funções",
        description: "Escreva transformações de dados idiomáticas e concisas.",
        order: 2,
        lessons: [
          {
            title: "List Comprehensions com Filtro",
            order: 1,
            xpReward: 25,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "List comprehensions combinam mapeamento e filtro em uma única expressão legível e mais rápida que loops `append` manuais.",
                sections: [
                  {
                    heading: "Filtrando e transformando em 1 linha",
                    body: "Sintaxe: `[expressao for item in colecao if condicao]`.",
                    code: {
                      language: "python",
                      snippet: `vendas = [45, 120, 80, 250]
altas_com_taxa = [v * 1.1 for v in vendas if v >= 100]
# [132.0, 275.0]`,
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
                  "O filtro `if x > 2` mantém apenas `3` e `4`; multiplicando cada um por 2, o resultado é `[6, 8]`.",
              },
            },
          },
          {
            title: "Funções com *args, **kwargs e Type Hints",
            order: 2,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Type hints em Python deixam APIs e pipelines de dados muito mais fáceis de manter em equipe.",
                sections: [
                  {
                    heading: "Anotando parâmetros e retorno",
                    body: "Combine valores padrão com anotações de tipo para clareza imediata.",
                    code: {
                      language: "python",
                      snippet: `def calcular_media(valores: list[float]) -> float:
    if not valores:
        return 0.0
    return sum(valores) / len(valores)`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Por que é boa prática verificar `if not valores:` antes de `sum(valores) / len(valores)`?",
                options: [
                  "Para evitar ZeroDivisionError quando a lista recebida estiver vazia",
                  "Porque `sum()` não aceita floats",
                  "Porque `len()` retorna negativo em listas vazias",
                  "Para converter a lista em dicionário",
                ],
                correctIndex: 0,
                explanation:
                  "Se `valores` for `[]`, `len(valores)` é `0`, o que lançaria `ZeroDivisionError`. Tratar listas vazias torna a função resiliente.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 3: Manipulação de Dados & Scripts",
        description: "Agregação de registros e leitura segura de arquivos com context managers.",
        order: 3,
        lessons: [
          {
            title: "Context Managers (with open) e JSON",
            order: 1,
            xpReward: 35,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "O bloco `with` garante que arquivos e conexões sejam fechados automaticamente mesmo quando ocorre uma exceção.",
                sections: [
                  {
                    heading: "Lendo JSON com segurança",
                    body: "Sempre especifique `encoding='utf-8'` ao ler ou escrever arquivos texto em Python no Windows e Linux.",
                    code: {
                      language: "python",
                      snippet: `import json

with open("dados.json", "r", encoding="utf-8") as arquivo:
    registros = json.load(arquivo)`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual a principal vantagem de usar `with open(...) as f:` em Python?",
                options: [
                  "Fecha o arquivo automaticamente ao sair do bloco, mesmo em caso de erro",
                  "Compacta o arquivo em ZIP automaticamente",
                  "Executa a leitura em múltiplas threads",
                  "Ignora erros de sintaxe JSON",
                ],
                correctIndex: 0,
                explanation:
                  "O context manager (`with`) executa o fechamento (`__exit__`) automaticamente ao finalizar o bloco, prevenindo vazamento de descritores de arquivo.",
              },
            },
          },
          {
            title: "Agrupando Métricas com Dicionários",
            order: 2,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Antes mesmo de importar bibliotecas pesadas, Python puro agrupa e soma grandes volumes de registros em poucas linhas.",
                sections: [
                  {
                    heading: "Soma por categoria",
                    body: "Use `totais[cat] = totais.get(cat, 0) + valor` para agregar contagens ou receitas por categoria.",
                    code: {
                      language: "python",
                      snippet: `pedidos = [
    {"cat": "livros", "valor": 80},
    {"cat": "hardware", "valor": 300},
    {"cat": "livros", "valor": 120},
]
totais = {}
for p in pedidos:
    cat = p["cat"]
    totais[cat] = totais.get(cat, 0) + p["valor"]
# {'livros': 200, 'hardware': 300}`,
                    },
                  },
                ],
              },
              challenge: {
                type: "code-fill",
                prompt: "Ao final do loop acima, qual é o valor de `totais['livros']`?",
                language: "python",
                codeTemplate: `totais = {}\nfor v in [80, 120]:\n    totais["livros"] = totais.get("livros", 0) + v`,
                options: ["80", "120", "200", "0"],
                correctIndex: 2,
                explanation:
                  "Na primeira iteração `0 + 80 = 80`; na segunda `80 + 120 = 200`.",
              },
            },
          },
        ],
      },
    ],
  },
  {
    title: "SQL & Bancos Relacionais",
    description:
      "Domine consultas SQL em PostgreSQL: SELECT, filtros, JOINs, GROUP BY, índices e integridade transacional.",
    slug: "sql-e-bancos-de-dados",
    modules: [
      {
        title: "Módulo 1: Consultas SELECT, WHERE e ORDER BY",
        description: "Extraia exatamente os dados que a aplicação precisa.",
        order: 1,
        lessons: [
          {
            title: "Filtrando e Ordenando Resultados",
            order: 1,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Evite `SELECT *` em produção: projete apenas as colunas necessárias e combine `WHERE`, `ORDER BY` e `LIMIT`.",
                sections: [
                  {
                    heading: "Top devs da semana em SQL",
                    body: "A ordem lógica da query SQL é: `FROM` → `WHERE` → `ORDER BY` → `LIMIT`.",
                    code: {
                      language: "sql",
                      snippet: `SELECT username, weekly_xp
FROM users
WHERE weekly_xp > 0
ORDER BY weekly_xp DESC
LIMIT 10;`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual cláusula ordena os usuários do maior `weekly_xp` para o menor?",
                options: [
                  "ORDER BY weekly_xp ASC",
                  "ORDER BY weekly_xp DESC",
                  "GROUP BY weekly_xp DESC",
                  "SORT weekly_xp MAX",
                ],
                correctIndex: 1,
                explanation:
                  "`ORDER BY coluna DESC` ordena de forma decrescente (do maior valor para o menor).",
              },
            },
          },
          {
            title: "Buscas com ILIKE e Tratamento de NULL",
            order: 2,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Em SQL, `NULL` nunca é igual a nada (`= NULL` não funciona!). Use sempre `IS NULL` ou `IS NOT NULL`.",
                sections: [
                  {
                    heading: "Comparando NULL corretamente",
                    body: "No PostgreSQL, use `ILIKE` para busca case-insensitive e `IS NOT NULL` para filtrar campos preenchidos.",
                    code: {
                      language: "sql",
                      snippet: `SELECT username, bio
FROM users
WHERE bio IS NOT NULL
  AND username ILIKE '%dev%';`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual condição SQL filtra corretamente registros onde a coluna `completed_at` está preenchida?",
                options: [
                  "WHERE completed_at != NULL",
                  "WHERE completed_at IS NOT NULL",
                  "WHERE completed_at <> 'NULL'",
                  "WHERE NOT completed_at = NULL",
                ],
                correctIndex: 1,
                explanation:
                  "Em SQL, comparações com `=` ou `!=` contra `NULL` resultam em `UNKNOWN`. O operador correto é `IS NULL` / `IS NOT NULL`.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 2: JOINs e Agregações (GROUP BY)",
        description: "Cruze tabelas relacionadas e gere relatórios reais.",
        order: 2,
        lessons: [
          {
            title: "INNER JOIN vs LEFT JOIN",
            order: 1,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "`INNER JOIN` retorna apenas linhas com correspondência nas duas tabelas; `LEFT JOIN` preserva todas as linhas da tabela da esquerda.",
                sections: [
                  {
                    heading: "Listando todos os grupos e sua contagem de membros",
                    body: "Se um grupo ainda tiver 0 membros, `LEFT JOIN` garante que ele continue aparecendo na consulta.",
                    code: {
                      language: "sql",
                      snippet: `SELECT g.name, COUNT(gm.id) AS total_membros
FROM groups g
LEFT JOIN group_members gm ON gm.group_id = g.id
GROUP BY g.id, g.name;`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Você quer listar TODOS os usuários e quantas lições cada um concluiu — incluindo quem concluiu 0 lições. Qual JOIN usar?",
                options: [
                  "INNER JOIN",
                  "LEFT JOIN (com users à esquerda)",
                  "CROSS JOIN",
                  "RIGHT JOIN (com users à esquerda)",
                ],
                correctIndex: 1,
                explanation:
                  "`LEFT JOIN` mantém todos os registros da tabela `users` mesmo quando não existe nenhum registro correspondente em `user_progress`.",
              },
            },
          },
          {
            title: "WHERE vs HAVING em Agregações",
            order: 2,
            xpReward: 35,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "`WHERE` filtra linhas ANTES do agrupamento; `HAVING` filtra grupos DEPOIS do `GROUP BY` usando funções como `COUNT()` e `SUM()`.",
                sections: [
                  {
                    heading: "Filtrando grupos com mais de 5 membros",
                    body: "Você não pode colocar `COUNT(*) > 5` no `WHERE` — use `HAVING`.",
                    code: {
                      language: "sql",
                      snippet: `SELECT group_id, COUNT(*) AS membros
FROM group_members
GROUP BY group_id
HAVING COUNT(*) >= 5;`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual cláusula permite filtrar apenas autores que publicaram mais de 3 posts (`COUNT(*) > 3`)?",
                options: ["WHERE COUNT(*) > 3", "HAVING COUNT(*) > 3", "ORDER BY COUNT(*) > 3", "LIMIT COUNT(*) > 3"],
                correctIndex: 1,
                explanation:
                  "Condições sobre funções agregadas (`COUNT`, `SUM`, `AVG`) devem ser aplicadas na cláusula `HAVING` após o `GROUP BY`.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 3: Índices e Transações ACID",
        description: "Performance de consultas e consistência financeira/gamificada.",
        order: 3,
        lessons: [
          {
            title: "Chaves Únicas e Índices Compostos",
            order: 1,
            xpReward: 35,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Restrições `UNIQUE(user_id, lesson_id)` no banco impedem duplicidades mesmo sob requisições simultâneas e criam um índice rápido automaticamente.",
                sections: [
                  {
                    heading: "Garantia no nível do banco",
                    body: "Nunca confie apenas em `if` na aplicação para evitar registros duplicados — proteja com `UNIQUE` no banco.",
                    code: {
                      language: "sql",
                      snippet: `CREATE UNIQUE INDEX idx_user_lesson
ON user_progress (user_id, lesson_id);`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Por que definir `@@unique([userId, lessonId])` no banco além da checagem no backend?",
                options: [
                  "Garante unicidade atômica mesmo com cliques duplos/concorrência e acelera buscas pelo par de colunas",
                  "Porque o PostgreSQL não permite `SELECT` sem `UNIQUE`",
                  "Para criptografar os IDs automaticamente",
                  "Para apagar registros antigos após 24 horas",
                ],
                correctIndex: 0,
                explanation:
                  "Índices únicos impõem integridade atômica contra race conditions e aceleram consultas filtradas por `(user_id, lesson_id)`.",
              },
            },
          },
          {
            title: "Transações Atômicas (BEGIN / COMMIT / ROLLBACK)",
            order: 2,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Uma transação garante que um conjunto de operações aconteça por inteiro (tudo ou nada): se a segunda falhar, a primeira é desfeita.",
                sections: [
                  {
                    heading: "Concluindo lição e somando XP atomicamente",
                    body: "Se salvar `user_progress` der certo mas somar `xp` falhar, o `ROLLBACK` evita estado inconsistente.",
                    code: {
                      language: "sql",
                      snippet: `BEGIN;
INSERT INTO user_progress (user_id, lesson_id, completed) VALUES ($1, $2, true);
UPDATE users SET xp = xp + 20, weekly_xp = weekly_xp + 20 WHERE id = $1;
COMMIT;`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "O que acontece se a segunda instrução dentro de uma transação falhar antes do `COMMIT`?",
                options: [
                  "A primeira instrução fica salva permanentemente e apenas a segunda falha",
                  "O banco executa ROLLBACK e desfaz todas as alterações da transação",
                  "A tabela inteira é apagada",
                  "O banco ignora o erro e continua",
                ],
                correctIndex: 1,
                explanation:
                  "A propriedade de Atomicidade (ACID) garante que, em caso de falha, todas as alterações da transação são revertidas (`ROLLBACK`).",
              },
            },
          },
        ],
      },
    ],
  },
  {
    title: "React & Next.js Moderno",
    description:
      "Construa interfaces reativas e aplicações fullstack com React Hooks, Server Components, App Router e boas práticas de estado.",
    slug: "react-e-nextjs-moderno",
    modules: [
      {
        title: "Módulo 1: Componentes, Props e Estado",
        description: "Fundamentos da renderização declarativa em React.",
        order: 1,
        lessons: [
          {
            title: "Imutabilidade com useState",
            order: 1,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "O React detecta mudanças comparando a referência do estado. Por isso, nunca faça `array.push()` direto no estado — sempre crie um novo array ou objeto.",
                sections: [
                  {
                    heading: "Atualizando listas corretamente",
                    body: "Use a forma funcional `setItems(prev => [...prev, novo])` quando o próximo estado depender do anterior.",
                    code: {
                      language: "typescript",
                      snippet: `const [tags, setTags] = useState<string[]>(["react"]);

function addTag(nova: string) {
  setTags((prev) => [...prev, nova]);
}`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Por que fazer `items.push(novo); setItems(items);` NÃO dispara re-renderização no React?",
                options: [
                  "Porque a referência do array na memória continuou a mesma e o React assume que nada mudou",
                  "Porque `push` não funciona em TypeScript",
                  "Porque `useState` só aceita números",
                  "Porque arrays precisam ser convertidos em JSON antes",
                ],
                correctIndex: 0,
                explanation:
                  "O React usa `Object.is` para comparar o estado anterior e o novo. Mutar o array mantém a mesma referência, impedindo o re-render.",
              },
            },
          },
          {
            title: "Listas e a Prop key",
            order: 2,
            xpReward: 20,
            difficulty: Difficulty.EASY,
            payload: {
              version: 1,
              theory: {
                summary:
                  "A prop `key` ajuda o React a identificar qual item mudou, foi adicionado ou removido — use IDs únicos e estáveis em vez do índice quando a lista puder mudar de ordem.",
                sections: [
                  {
                    heading: "Usando IDs estáveis",
                    body: "Usar o índice (`idx`) como `key` em listas reordenáveis ou filtráveis pode misturar o estado interno de inputs.",
                    code: {
                      language: "typescript",
                      snippet: `{tickets.map((ticket) => (
  <TicketCard key={ticket.id} ticket={ticket} />
))}`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual é o melhor valor para `key` ao renderizar uma lista de usuários que pode ser filtrada e reordenada?",
                options: [
                  "Math.random()",
                  "O índice do array (index)",
                  "O ID único e estável do registro (user.id)",
                  "Não passar `key`",
                ],
                correctIndex: 2,
                explanation:
                  "Um ID estável (`user.id`) permite que o React preserve corretamente o DOM e o estado de cada elemento mesmo quando a ordem muda.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 2: Hooks Essenciais na Prática",
        description: "Domine estado derivado, efeitos limpos e otimização sem excessos.",
        order: 2,
        lessons: [
          {
            title: "Estado Derivado vs useEffect Desnecessário",
            order: 1,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Se um valor pode ser calculado diretamente a partir das props ou do estado atual (como uma lista filtrada), calcule durante a renderização — não duplique em outro `useState` + `useEffect`.",
                sections: [
                  {
                    heading: "Filtro direto sem estado duplicado",
                    body: "Isso evita renderizações extras e bugs de dessincronização.",
                    code: {
                      language: "typescript",
                      snippet: `const [query, setQuery] = useState("");
// Calculado direto — sem useEffect!
const filtrados = items.filter((i) =>
  i.title.toLowerCase().includes(query.toLowerCase())
);`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Você tem `items` (prop) e `query` (state). Qual a melhor forma de obter `filteredItems` em React?",
                options: [
                  "Calcular diretamente no corpo do componente (ou com `useMemo` se for custoso)",
                  "Criar um segundo `useState` e sincronizar dentro de um `useEffect`",
                  "Salvar `filteredItems` no `localStorage` a cada tecla",
                  "Mutar a prop `items` diretamente",
                ],
                correctIndex: 0,
                explanation:
                  "Derivar valores durante o render elimina estados redundantes e evita renderizações em cascata desnecessárias.",
              },
            },
          },
          {
            title: "Limpeza (Cleanup) em useEffect",
            order: 2,
            xpReward: 30,
            difficulty: Difficulty.MEDIUM,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Sempre retorne uma função de limpeza no `useEffect` quando registrar `setInterval`, `setTimeout`, WebSockets ou listeners globais.",
                sections: [
                  {
                    heading: "Evitando vazamento de memória",
                    body: "A função retornada roda quando o componente desmonta ou antes de o efeito reexecutar.",
                    code: {
                      language: "typescript",
                      snippet: `useEffect(() => {
  const id = setInterval(() => tick(), 1000);
  return () => clearInterval(id);
}, []);`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "O que acontece se você registrar `window.addEventListener('keydown', ...)` em um `useEffect` sem retornar `removeEventListener`?",
                options: [
                  "O listener permanece ativo mesmo após o componente desmontar, causando memory leak e chamadas duplicadas",
                  "O navegador bloqueia o teclado automaticamente",
                  "O Next.js recusa compilar o projeto",
                  "O listener só dispara uma única vez",
                ],
                correctIndex: 0,
                explanation:
                  "Sem cleanup (`removeEventListener`), cada montagem do componente acumula novos listeners na janela, causando vazamentos e bugs.",
              },
            },
          },
        ],
      },
      {
        title: "Módulo 3: Server Components & App Router",
        description: "Arquitetura fullstack moderna no Next.js App Router.",
        order: 3,
        lessons: [
          {
            title: "Server Components vs Client Components",
            order: 1,
            xpReward: 35,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "No App Router, componentes são Server Components por padrão: eles acessam o banco de dados diretamente sem enviar código de servidor ao navegador. Use `'use client'` apenas na folha interativa.",
                sections: [
                  {
                    heading: "Mantendo o bundle leve",
                    body: "Busque dados sensíveis (Prisma, chaves de API) em Server Components e passe apenas os dados serializados como props para Client Components.",
                    code: {
                      language: "typescript",
                      snippet: `// Server Component (sem 'use client')
import { prisma } from "@/lib/prisma";

export default async function TracksSection() {
  const tracks = await prisma.track.findMany();
  return <TracksExplorer tracks={tracks} />;
}`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Quando você DEVE adicionar a diretiva `'use client'` no topo de um componente no Next.js App Router?",
                options: [
                  "Quando o componente usa hooks interativos do cliente (`useState`, `useEffect`, eventos `onClick`) ou APIs do browser",
                  "Sempre que o componente faz uma consulta com Prisma no PostgreSQL",
                  "Em todos os arquivos `layout.tsx` obrigatoriamente",
                  "Sempre que o componente renderiza HTML estático",
                ],
                correctIndex: 0,
                explanation:
                  "`'use client'` marca a fronteira de interatividade do cliente. Acesso direto ao banco deve permanecer em Server Components ou Route Handlers.",
              },
            },
          },
          {
            title: "Streaming com Suspense no Next.js",
            order: 2,
            xpReward: 40,
            difficulty: Difficulty.HARD,
            payload: {
              version: 1,
              theory: {
                summary:
                  "Envolver componentes assíncronos em `<Suspense fallback={<Skeleton />}>` envia a casca estática imediatamente enquanto os dados dinâmicos chegam por streaming.",
                sections: [
                  {
                    heading: "Carregamento instantâneo percebido",
                    body: "Com Cache Components no Next.js 16, `<Suspense>` delimita exatamente o que é pré-renderizado na casca estática e o que faz streaming por requisição.",
                    code: {
                      language: "typescript",
                      snippet: `<Suspense fallback={<DashboardSkeleton />}>
  <DashboardContent />
</Suspense>`,
                    },
                  },
                ],
              },
              challenge: {
                type: "multiple-choice",
                prompt: "Qual é o benefício de envolver um Server Component assíncrono em `<Suspense fallback={...}>`?",
                options: [
                  "Permite enviar o layout/casca imediatamente ao navegador enquanto o bloco dinâmico faz streaming",
                  "Desabilita completamente o JavaScript no cliente",
                  "Substitui o banco de dados PostgreSQL por cache local",
                  "Impede que o componente faça requisições ao banco",
                ],
                correctIndex: 0,
                explanation:
                  "`<Suspense>` libera o envio imediato da casca HTML e exibe um fallback enquanto os dados assíncronos terminam no servidor.",
              },
            },
          },
        ],
      },
    ],
  },
];
