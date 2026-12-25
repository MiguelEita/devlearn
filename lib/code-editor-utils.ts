import type { KeyboardEvent } from "react";

/**
 * Habilita Tab (indentar) e Shift+Tab (desindentar) em <textarea> de código,
 * sem perder o foco do editor e mantendo a posição do cursor/seleção.
 */
export function handleCodeEditorKeyDown(
  e: KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (nextValue: string) => void,
  indentSize: 2 | 4 = 2
): void {
  if (e.key !== "Tab") return;
  e.preventDefault();

  const el = e.currentTarget;
  const start = el.selectionStart ?? 0;
  const end = el.selectionEnd ?? 0;
  const indent = " ".repeat(indentSize);

  const selected = value.slice(start, end);

  if (e.shiftKey) {
    // Desindentar a(s) linha(s) afetada(s)
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const block = value.slice(lineStart, end);
    const lines = block.split("\n");
    let removedFirst = 0;
    let totalRemoved = 0;

    const updatedLines = lines.map((line, idx) => {
      if (line.startsWith(indent)) {
        if (idx === 0) removedFirst = indent.length;
        totalRemoved += indent.length;
        return line.slice(indent.length);
      }
      if (line.startsWith("\t")) {
        if (idx === 0) removedFirst = 1;
        totalRemoved += 1;
        return line.slice(1);
      }
      const leadingSpaces = line.match(/^ +/)?.[0].length ?? 0;
      if (leadingSpaces > 0) {
        const toRemove = Math.min(leadingSpaces, indent.length);
        if (idx === 0) removedFirst = toRemove;
        totalRemoved += toRemove;
        return line.slice(toRemove);
      }
      return line;
    });

    if (totalRemoved === 0) return;

    const nextValue = value.slice(0, lineStart) + updatedLines.join("\n") + value.slice(end);
    onChange(nextValue);

    const nextStart = Math.max(lineStart, start - removedFirst);
    const nextEnd = Math.max(nextStart, end - totalRemoved);
    requestAnimationFrame(() => {
      el.setSelectionRange(nextStart, nextEnd);
    });
    return;
  }

  // Indentar múltiplas linhas selecionadas
  if (start !== end && selected.includes("\n")) {
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const block = value.slice(lineStart, end);
    const lines = block.split("\n");
    const indented = lines.map((line) => indent + line).join("\n");
    const nextValue = value.slice(0, lineStart) + indented + value.slice(end);
    onChange(nextValue);

    const nextStart = start + indent.length;
    const nextEnd = end + indent.length * lines.length;
    requestAnimationFrame(() => {
      el.setSelectionRange(nextStart, nextEnd);
    });
    return;
  }

  // Inserir indentação no cursor
  const nextValue = value.slice(0, start) + indent + value.slice(end);
  onChange(nextValue);

  const nextPos = start + indent.length;
  requestAnimationFrame(() => {
    el.setSelectionRange(nextPos, nextPos);
  });
}
