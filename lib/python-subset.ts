/**
 * Transpilador leve e seguro de um subconjunto didático de Python -> JavaScript
 * para executar os chamados da trilha "Python do Zero" tanto no preview do navegador
 * quanto no sandbox isolado `node:vm` da Vercel (onde não há binário python3).
 *
 * Suporta:
 * - def nome(a, b):
 * - if / elif / else
 * - for x in iteravel: / for i in range(...): / for k, v in d.items():
 * - while condicao:
 * - return, break, continue, pass
 * - Operadores: and, or, not, True, False, None, //, **, in, not in
 * - Builtins: len, sum, min, max, sorted, abs, round, range, int, float, str, list, set, dict, bool
 * - Métodos comuns: .append(), .lower(), .upper(), .strip(), .split(), .join(), .get(), .items(), .keys(), .values()
 */

export const PYTHON_RUNTIME_PRELUDE = `
const len = (x) => (x == null ? 0 : typeof x === "string" || Array.isArray(x) ? x.length : typeof x === "object" ? Object.keys(x).length : 0);
const sum = (arr, start = 0) => Array.from(arr).reduce((a, b) => a + b, start);
const min = (...args) => { const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args; return Math.min(...list); };
const max = (...args) => { const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args; return Math.max(...list); };
const abs = (n) => Math.abs(n);
const round = (n, digits = 0) => { const f = Math.pow(10, digits); return Math.round((n + Number.EPSILON) * f) / f; };
const sorted = (iter, reverse = false) => {
  const arr = Array.from(iter);
  arr.sort((a, b) => {
    if (typeof a === "number" && typeof b === "number") return reverse ? b - a : a - b;
    const sa = String(a); const sb = String(b);
    return reverse ? sb.localeCompare(sa) : sa.localeCompare(sb);
  });
  return arr;
};
const range = (a, b, step = 1) => {
  let start = 0, stop = a;
  if (b !== undefined) { start = a; stop = b; }
  const out = [];
  if (step > 0) { for (let i = start; i < stop; i += step) out.push(i); }
  else if (step < 0) { for (let i = start; i > stop; i += step) out.push(i); }
  return out;
};
const int = (v) => parseInt(v, 10);
const float = (v) => parseFloat(v);
const str = (v) => String(v);
const bool = (v) => Boolean(v);
const list = (v) => (v === undefined ? [] : Array.from(v));
const set = (v) => (v === undefined ? [] : Array.from(new Set(v)));
const dict = () => ({});
const __pyIn = (needle, container) => {
  if (typeof container === "string") return container.includes(String(needle));
  if (Array.isArray(container)) return container.includes(needle);
  if (container && typeof container === "object") return Object.hasOwn(container, needle);
  return false;
};
const __pyGet = (obj, key, defVal = null) => (obj && Object.hasOwn(obj, key) ? obj[key] : defVal);
const __pyItems = (obj) => Object.entries(obj || {});
const __pyKeys = (obj) => Object.keys(obj || {});
const __pyValues = (obj) => Object.values(obj || {});
const __pySplit = (s, sep) => {
  if (sep === undefined) {
    const trimmed = String(s).trim();
    return trimmed ? trimmed.split(/\\s+/) : [];
  }
  return String(s).split(sep);
};
const __pyIndex = (seq, idx) => (idx < 0 ? seq[seq.length + idx] : seq[idx]);
const __pyFloorDiv = (a, b) => Math.floor(a / b);
`;

function stripInlineComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : "";
    if (ch === "'" && !inDouble && prev !== "\\") inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== "\\") inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble) {
      return line.slice(0, i);
    }
  }
  return line;
}

const MAX_EXPR_DEPTH = 4;
const MAX_PYTHON_LINES = 250;

function transformPythonExpr(expr: string, depth = 0): string {
  if (depth > MAX_EXPR_DEPTH) {
    throw new Error("Expressão Python muito aninhada.");
  }
  // Protege literais de string durante substituições
  const strings: string[] = [];
  let s = expr.replace(/(f?)(["'])((?:\\.|(?!\2).)*)\2/g, (_m, fPrefix, quote, inner) => {
    const token = `__STR_${strings.length}__`;
    if (fPrefix === "f") {
      // Escapa crases e ${ literais antes de interpolar {expr}
      const safeInner = String(inner).replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
      const converted = safeInner.replace(/\{([^}]+)\}/g, (_fm: string, innerExpr: string) => {
        return "${" + transformPythonExpr(innerExpr, depth + 1) + "}";
      });
      strings.push("`" + converted + "`");
    } else {
      strings.push(`${quote}${inner}${quote}`);
    }
    return token;
  });

  // Constantes booleanas / None
  s = s
    .replace(/\bTrue\b/g, "true")
    .replace(/\bFalse\b/g, "false")
    .replace(/\bNone\b/g, "null");

  // Operadores lógicos e pertinência
  s = s.replace(
    /([A-Za-z0-9_.\[\]()'"`]+)\s+not\s+in\s+([A-Za-z0-9_.\[\]()'"`]+)/g,
    "!__pyIn($1, $2)"
  );
  s = s.replace(
    /([A-Za-z0-9_.\[\]()'"`]+)\s+in\s+([A-Za-z0-9_.\[\]()'"`]+)/g,
    "__pyIn($1, $2)"
  );
  s = s
    .replace(/\band\b/g, "&&")
    .replace(/\bor\b/g, "||")
    .replace(/\bnot\s+/g, "!");

  // Divisão inteira a // b
  s = s.replace(
    /([A-Za-z0-9_.)\]]+)\s*\/\/\s*([A-Za-z0-9_.(\[]+)/g,
    "__pyFloorDiv($1, $2)"
  );

  // Métodos Python -> JS equivalentes
  s = s
    .replace(/\.append\(/g, ".push(")
    .replace(/\.lower\(\)/g, ".toLowerCase()")
    .replace(/\.upper\(\)/g, ".toUpperCase()")
    .replace(/\.strip\(\)/g, ".trim()")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.split\(\)/g, "__pySplit($1)")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.split\(([^)]+)\)/g, "__pySplit($1, $2)")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.get\(([^)]+)\)/g, "__pyGet($1, $2)")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.items\(\)/g, "__pyItems($1)")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.keys\(\)/g, "__pyKeys($1)")
    .replace(/([A-Za-z0-9_.\[\]()]+)\.values\(\)/g, "__pyValues($1)");

  // Índice negativo simples: arr[-1] -> __pyIndex(arr, -1)
  s = s.replace(/([A-Za-z_][A-Za-z0-9_]*)\[(-\d+)\]/g, "__pyIndex($1, $2)");

  // Slicing invertido [::-1]
  s = s.replace(
    /([A-Za-z_][A-Za-z0-9_]*)\[::-1\]/g,
    '(typeof $1 === "string" ? $1.split("").reverse().join("") : [...$1].reverse())'
  );

  // Restaura strings
  s = s.replace(/__STR_(\d+)__/g, (_m, idx) => strings[Number(idx)] ?? '""');

  // sep.join(arr) -> arr.join(sep)
  s = s.replace(/(["'`][^"'`]*["'`])\.join\(([^)]+)\)/g, "Array.from($2).join($1)");

  return s;
}

export function transpilePythonSubsetToJs(pythonCode: string): string {
  if (pythonCode.length > 8000) {
    throw new Error("Código Python excede o limite de 8000 caracteres.");
  }
  const rawLines = pythonCode.replace(/\r\n/g, "\n").replace(/\t/g, "    ").split("\n");
  if (rawLines.length > MAX_PYTHON_LINES) {
    throw new Error(`Código Python excede o limite de ${MAX_PYTHON_LINES} linhas.`);
  }
  const out: string[] = [PYTHON_RUNTIME_PRELUDE];
  const indentStack: number[] = [0];
  const declaredVarsByScope: Array<Set<string>> = [new Set()];

  const closeBlocksTo = (targetIndent: number) => {
    while (indentStack.length > 1 && indentStack[indentStack.length - 1] > targetIndent) {
      indentStack.pop();
      declaredVarsByScope.pop();
      out.push(" ".repeat(indentStack[indentStack.length - 1]) + "}");
    }
  };

  for (let lineNo = 0; lineNo < rawLines.length; lineNo++) {
    const cleaned = stripInlineComment(rawLines[lineNo]);
    if (!cleaned.trim()) continue;

    const indent = cleaned.length - cleaned.trimStart().length;
    const trimmed = cleaned.trim();

    closeBlocksTo(indent);
    const pad = " ".repeat(indent);

    // def func(a, b): — valida estritamente identificadores simples nos parâmetros
    const defMatch = trimmed.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:$/);
    if (defMatch) {
      const [, fnName, rawParams] = defMatch;
      const paramNames = rawParams
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      for (const p of paramNames) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(p)) {
          throw new Error(`Parâmetro inválido na definição de ${fnName}: "${p}".`);
        }
      }
      out.push(`${pad}function ${fnName}(${paramNames.join(", ")}) {`);
      indentStack.push(indent + 1);
      declaredVarsByScope.push(new Set(paramNames));
      continue;
    }

    // if cond:
    const ifMatch = trimmed.match(/^if\s+(.+):$/);
    if (ifMatch) {
      out.push(`${pad}if (${transformPythonExpr(ifMatch[1])}) {`);
      indentStack.push(indent + 1);
      declaredVarsByScope.push(new Set(declaredVarsByScope[declaredVarsByScope.length - 1]));
      continue;
    }

    // elif cond:
    const elifMatch = trimmed.match(/^elif\s+(.+):$/);
    if (elifMatch) {
      out.push(`${pad}else if (${transformPythonExpr(elifMatch[1])}) {`);
      indentStack.push(indent + 1);
      declaredVarsByScope.push(new Set(declaredVarsByScope[declaredVarsByScope.length - 1]));
      continue;
    }

    // else:
    if (trimmed === "else:") {
      out.push(`${pad}else {`);
      indentStack.push(indent + 1);
      declaredVarsByScope.push(new Set(declaredVarsByScope[declaredVarsByScope.length - 1]));
      continue;
    }

    // for a, b in iter:
    const forPairMatch = trimmed.match(
      /^for\s+([A-Za-z_][A-Za-z0-9_]*)\s*,\s*([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/
    );
    if (forPairMatch) {
      const [, v1, v2, iter] = forPairMatch;
      out.push(`${pad}for (const [${v1}, ${v2}] of ${transformPythonExpr(iter)}) {`);
      indentStack.push(indent + 1);
      const scope = new Set(declaredVarsByScope[declaredVarsByScope.length - 1]);
      scope.add(v1);
      scope.add(v2);
      declaredVarsByScope.push(scope);
      continue;
    }

    // for x in iter:
    const forMatch = trimmed.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/);
    if (forMatch) {
      const [, varName, iter] = forMatch;
      out.push(`${pad}for (const ${varName} of ${transformPythonExpr(iter)}) {`);
      indentStack.push(indent + 1);
      const scope = new Set(declaredVarsByScope[declaredVarsByScope.length - 1]);
      scope.add(varName);
      declaredVarsByScope.push(scope);
      continue;
    }

    // while cond:
    const whileMatch = trimmed.match(/^while\s+(.+):$/);
    if (whileMatch) {
      out.push(`${pad}while (${transformPythonExpr(whileMatch[1])}) {`);
      indentStack.push(indent + 1);
      declaredVarsByScope.push(new Set(declaredVarsByScope[declaredVarsByScope.length - 1]));
      continue;
    }

    // pass
    if (trimmed === "pass") {
      out.push(`${pad};`);
      continue;
    }

    // return ...
    if (trimmed === "return") {
      out.push(`${pad}return null;`);
      continue;
    }
    const retMatch = trimmed.match(/^return\s+(.+)$/);
    if (retMatch) {
      out.push(`${pad}return ${transformPythonExpr(retMatch[1])};`);
      continue;
    }

    // break / continue
    if (trimmed === "break" || trimmed === "continue") {
      out.push(`${pad}${trimmed};`);
      continue;
    }

    // Atribuição simples: x = expr (declara let na primeira vez no escopo)
    const assignMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(?!=)(.+)$/);
    if (assignMatch) {
      const [, varName, rhs] = assignMatch;
      const scope = declaredVarsByScope[declaredVarsByScope.length - 1];
      if (!scope.has(varName)) {
        scope.add(varName);
        out.push(`${pad}let ${varName} = ${transformPythonExpr(rhs)};`);
      } else {
        out.push(`${pad}${varName} = ${transformPythonExpr(rhs)};`);
      }
      continue;
    }

    // Qualquer outra instrução (ex: arr.append(x), total += v, dict[k] = v)
    out.push(`${pad}${transformPythonExpr(trimmed)};`);
  }

  closeBlocksTo(0);
  return out.join("\n");
}
