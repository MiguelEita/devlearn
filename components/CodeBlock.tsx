"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { TOKEN_CLASSES, tokenizeLine } from "@/lib/syntax-highlight";

interface CodeBlockProps {
  code: string;
  language?: string | null;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = "javascript",
  showLineNumbers = true,
  className = "",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const normalizedLang = (language || "code").toLowerCase();
  const lines = code.replace(/\r\n/g, "\n").split("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div
      className={`overflow-hidden rounded-xl border border-line bg-[#131211] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-ink-subtle" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            {normalizedLang}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-sage" />
              <span className="text-sage">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <pre className="m-0">
          <code>
            {lines.map((line, lineIdx) => {
              const tokens = tokenizeLine(line, normalizedLang);
              return (
                <div key={lineIdx} className="flex">
                  {showLineNumbers && (
                    <span className="mr-4 w-6 shrink-0 select-none text-right text-xs text-ink-subtle">
                      {lineIdx + 1}
                    </span>
                  )}
                  <span className="whitespace-pre">
                    {tokens.length === 0
                      ? " "
                      : tokens.map((token, tokenIdx) => (
                          <span key={tokenIdx} className={TOKEN_CLASSES[token.type]}>
                            {token.value}
                          </span>
                        ))}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
