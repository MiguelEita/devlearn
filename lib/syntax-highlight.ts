export type TokenType =
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "function"
  | "type"
  | "operator"
  | "plain";

export interface CodeToken {
  type: TokenType;
  value: string;
}

const KEYWORD_SETS: Record<string, Set<string>> = {
  javascript: new Set([
    "const",
    "let",
    "var",
    "function",
    "return",
    "if",
    "else",
    "for",
    "while",
    "do",
    "switch",
    "case",
    "break",
    "continue",
    "default",
    "try",
    "catch",
    "finally",
    "throw",
    "new",
    "typeof",
    "instanceof",
    "in",
    "of",
    "async",
    "await",
    "import",
    "export",
    "from",
    "class",
    "extends",
    "super",
    "this",
    "true",
    "false",
    "null",
    "undefined",
    "void",
    "yield",
    "interface",
    "type",
    "enum",
    "implements",
    "readonly",
    "as",
    "keyof",
    "public",
    "private",
    "protected",
  ]),
  python: new Set([
    "def",
    "class",
    "return",
    "if",
    "elif",
    "else",
    "for",
    "while",
    "in",
    "not",
    "and",
    "or",
    "is",
    "None",
    "True",
    "False",
    "import",
    "from",
    "as",
    "with",
    "try",
    "except",
    "finally",
    "raise",
    "pass",
    "break",
    "continue",
    "lambda",
    "yield",
    "async",
    "await",
    "global",
    "nonlocal",
  ]),
  sql: new Set([
    "SELECT",
    "FROM",
    "WHERE",
    "INSERT",
    "INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE",
    "CREATE",
    "TABLE",
    "ALTER",
    "DROP",
    "JOIN",
    "INNER",
    "LEFT",
    "RIGHT",
    "FULL",
    "ON",
    "GROUP",
    "BY",
    "ORDER",
    "ASC",
    "DESC",
    "HAVING",
    "LIMIT",
    "OFFSET",
    "AS",
    "AND",
    "OR",
    "NOT",
    "NULL",
    "IS",
    "IN",
    "DISTINCT",
    "COUNT",
    "SUM",
    "AVG",
    "MAX",
    "MIN",
    "PRIMARY",
    "KEY",
    "FOREIGN",
    "REFERENCES",
    "select",
    "from",
    "where",
    "join",
    "on",
    "group",
    "by",
    "order",
    "limit",
    "as",
    "and",
    "or",
    "not",
    "null",
  ]),
  bash: new Set([
    "if",
    "then",
    "else",
    "fi",
    "for",
    "do",
    "done",
    "while",
    "export",
    "local",
    "echo",
    "cd",
    "ls",
    "npm",
    "npx",
    "git",
    "docker",
    "prisma",
    "node",
  ]),
  go: new Set([
    "package",
    "import",
    "func",
    "return",
    "var",
    "const",
    "type",
    "struct",
    "interface",
    "if",
    "else",
    "for",
    "range",
    "switch",
    "case",
    "default",
    "defer",
    "go",
    "chan",
    "select",
    "map",
    "nil",
    "true",
    "false",
  ]),
  rust: new Set([
    "fn",
    "let",
    "mut",
    "const",
    "pub",
    "struct",
    "enum",
    "impl",
    "trait",
    "for",
    "in",
    "while",
    "loop",
    "if",
    "else",
    "match",
    "return",
    "use",
    "mod",
    "async",
    "await",
    "true",
    "false",
    "Some",
    "None",
    "Ok",
    "Err",
  ]),
};

function resolveLanguageKey(language?: string | null): string {
  const normalized = (language ?? "javascript").toLowerCase().trim();
  if (["ts", "tsx", "typescript", "js", "jsx", "javascript", "mjs", "cjs"].includes(normalized)) {
    return "javascript";
  }
  if (["py", "python"].includes(normalized)) return "python";
  if (["sql", "postgres", "postgresql", "mysql"].includes(normalized)) return "sql";
  if (["sh", "bash", "zsh", "shell"].includes(normalized)) return "bash";
  if (["go", "golang"].includes(normalized)) return "go";
  if (["rs", "rust"].includes(normalized)) return "rust";
  return "javascript";
}

export function tokenizeLine(line: string, language?: string | null): CodeToken[] {
  const langKey = resolveLanguageKey(language);
  const keywords = KEYWORD_SETS[langKey] ?? KEYWORD_SETS.javascript;
  const tokens: CodeToken[] = [];

  const isHashCommentLang = langKey === "python" || langKey === "bash";
  const isSqlCommentLang = langKey === "sql";

  let i = 0;
  const len = line.length;

  while (i < len) {
    const ch = line[i];
    const next = i + 1 < len ? line[i + 1] : "";

    // Comments
    if (
      (!isHashCommentLang && !isSqlCommentLang && ch === "/" && next === "/") ||
      (isHashCommentLang && ch === "#") ||
      (isSqlCommentLang && ch === "-" && next === "-")
    ) {
      tokens.push({ type: "comment", value: line.slice(i) });
      break;
    }

    if (ch === "/" && next === "*") {
      const end = line.indexOf("*/", i + 2);
      const sliceEnd = end === -1 ? len : end + 2;
      tokens.push({ type: "comment", value: line.slice(i, sliceEnd) });
      i = sliceEnd;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (line[j] === "\\" && j + 1 < len) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ type: "string", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
      let j = i + 1;
      while (j < len && /[0-9._xXa-fA-F]/.test(line[j])) {
        j++;
      }
      tokens.push({ type: "number", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers / Keywords / Functions / Types
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[A-Za-z0-9_$]/.test(line[j])) {
        j++;
      }
      const word = line.slice(i, j);
      if (keywords.has(word)) {
        tokens.push({ type: "keyword", value: word });
      } else if (j < len && line[j] === "(") {
        tokens.push({ type: "function", value: word });
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        tokens.push({ type: "type", value: word });
      } else {
        tokens.push({ type: "plain", value: word });
      }
      i = j;
      continue;
    }

    // Operators & punctuation
    if (/[=<>!+\-*/%&|^~?:]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[=<>!&|+\-*/?:]/.test(line[j]) && j - i < 3) {
        j++;
      }
      tokens.push({ type: "operator", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Plain character / whitespace
    let j = i + 1;
    while (j < len && !/[A-Za-z0-9_$"'`/#\-=<>!+*%&|^~?:]/.test(line[j])) {
      j++;
    }
    tokens.push({ type: "plain", value: line.slice(i, j) });
    i = j;
  }

  return tokens;
}

export const TOKEN_CLASSES: Record<TokenType, string> = {
  keyword: "text-[#E06C5A] font-medium",
  string: "text-[#8CC48E]",
  comment: "text-[#6C6963] italic",
  number: "text-[#E2B26B]",
  function: "text-[#7AA8F8]",
  type: "text-[#D4A6E8]",
  operator: "text-[#C7B8A1]",
  plain: "text-[#E5E3DE]",
};
