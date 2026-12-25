"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  Loader2,
  Play,
  RotateCcw,
  Share2,
  Terminal,
  Trash2,
} from "lucide-react";
import { transpilePythonSubsetToJs } from "@/lib/python-subset";
import { handleCodeEditorKeyDown } from "@/lib/code-editor-utils";

type PlaygroundLang = "javascript" | "python";

interface PlaygroundTemplate {
  id: string;
  label: string;
  lang: PlaygroundLang;
  code: string;
}

const TEMPLATES: PlaygroundTemplate[] = [
  {
    id: "js-hello",
    label: "JS • Filtro & Map",
    lang: "javascript",
    code: `const devs = [
  { nome: "Ana", xp: 420 },
  { nome: "Leo", xp: 180 },
  { nome: "Bia", xp: 610 },
];

const destaques = devs
  .filter((d) => d.xp >= 300)
  .sort((a, b) => b.xp - a.xp);

console.log("Top Devs:", destaques);`,
  },
  {
    id: "js-fibo",
    label: "JS • Fibonacci",
    lang: "javascript",
    code: `function fibonacci(n) {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq.slice(0, n);
}

console.log("10 primeiros:", fibonacci(10).join(", "));`,
  },
  {
    id: "py-hello",
    label: "Python • Loop & f-string",
    lang: "python",
    code: `notas = [8.5, 9.0, 7.5, 10.0]
media = round(sum(notas) / len(notas), 2)
print(f"Total de provas: {len(notas)}")
print(f"Média final: {media}")

if media >= 7:
    print("Status: Aprovado!")
else:
    print("Status: Revisar conteúdo")`,
  },
  {
    id: "py-dict",
    label: "Python • Contador de Palavras",
    lang: "python",
    code: `texto = "python js python sql python git"
contagem = {}

for palavra in texto.split():
    contagem[palavra] = contagem.get(palavra, 0) + 1

for tech, qtd in contagem.items():
    print(f"{tech}: {qtd}x")`,
  },
];

interface LogEntry {
  kind: "log" | "error" | "info";
  text: string;
}

export function PlaygroundClient() {
  const [language, setLanguage] = useState<PlaygroundLang>("javascript");
  const [code, setCode] = useState(TEMPLATES[0].code);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      kind: "info",
      text: "Pronto! Clique em 'Executar Código' para rodar em sandbox isolada.",
    },
  ]);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const activeWorkerRef = useRef<Worker | null>(null);

  useEffect(() => {
    return () => {
      activeWorkerRef.current?.terminate();
    };
  }, []);

  function switchLanguage(next: PlaygroundLang) {
    setLanguage(next);
    const first = TEMPLATES.find((t) => t.lang === next);
    if (first) setCode(first.code);
    setLogs([
      {
        kind: "info",
        text: `Ambiente alterado para ${next === "python" ? "Python 3 (subconjunto didático)" : "JavaScript (ES2023)"}.`,
      },
    ]);
  }

  function runCode() {
    if (running) return;
    activeWorkerRef.current?.terminate();
    setRunning(true);
    setLogs([]);

    let compiledJs = code;
    if (language === "python") {
      try {
        compiledJs = transpilePythonSubsetToJs(code);
      } catch (err) {
        setLogs([
          {
            kind: "error",
            text: err instanceof Error ? err.message : "Erro de sintaxe Python.",
          },
        ]);
        setRunning(false);
        return;
      }
    }

    // Executa em Web Worker isolado (sem acesso a window/DOM/cookies) com timeout rígido de 1500ms
    const workerSource = `
      "use strict";
      const __logs = [];
      const __fmt = (v) => {
        if (typeof v === "string") return v;
        try { return JSON.stringify(v); } catch { return String(v); }
      };
      const console = {
        log: (...args) => __logs.push({ kind: "log", text: args.map(__fmt).join(" ") }),
        warn: (...args) => __logs.push({ kind: "info", text: args.map(__fmt).join(" ") }),
        error: (...args) => __logs.push({ kind: "error", text: args.map(__fmt).join(" ") }),
      };
      const print = (...args) => console.log(...args);
      try {
        const fn = new Function("console", "print", ${JSON.stringify(compiledJs)});
        fn(console, print);
        postMessage({ ok: true, logs: __logs });
      } catch (err) {
        __logs.push({ kind: "error", text: err && err.message ? String(err.message) : String(err) });
        postMessage({ ok: false, logs: __logs });
      }
    `;

    const blob = new Blob([workerSource], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    activeWorkerRef.current = worker;

    const timeout = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      activeWorkerRef.current = null;
      setLogs([
        {
          kind: "error",
          text: "Tempo limite excedido (1.5s) — verifique se há um loop infinito no seu código!",
        },
      ]);
      setRunning(false);
    }, 1500);

    worker.onmessage = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      activeWorkerRef.current = null;
      const incoming = (event.data?.logs ?? []) as LogEntry[];
      setLogs(
        incoming.length > 0
          ? incoming.slice(0, 100)
          : [{ kind: "info", text: "Código executado sem saída (use console.log ou print)." }]
      );
      setRunning(false);
    };

    worker.onerror = (err) => {
      window.clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      activeWorkerRef.current = null;
      setLogs([{ kind: "error", text: err.message || "Erro na execução isolada." }]);
      setRunning(false);
    };
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleShareCommunity() {
    if (sharing || code.trim().length < 5) return;
    setSharing(true);
    setShareMsg(null);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `Testei esse código em ${
            language === "python" ? "Python" : "JavaScript"
          } no Playground do DevLearn! O que acharam?`,
          codeSnippet: code.trim(),
          language,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setShareMsg({
          type: "error",
          text: data.error || "Não foi possível publicar na comunidade.",
        });
        return;
      }
      setShareMsg({
        type: "success",
        text: "Código publicado no feed da Comunidade!",
      });
    } catch {
      setShareMsg({ type: "error", text: "Erro de conexão ao compartilhar." });
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-ember" />
            <h1 className="text-xl font-bold tracking-tight text-ink">
              Playground de Código Livre
            </h1>
          </div>
          <p className="text-xs text-ink-muted">
            Pratique JavaScript e Python direto no navegador em sandbox isolada — sem precisar
            instalar nada.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-line bg-canvas p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => switchLanguage("javascript")}
            className={`rounded-md px-3 py-1.5 transition ${
              language === "javascript"
                ? "bg-ochre text-[#100F0E]"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            JavaScript (.js)
          </button>
          <button
            type="button"
            onClick={() => switchLanguage("python")}
            className={`rounded-md px-3 py-1.5 transition ${
              language === "python"
                ? "bg-sage text-[#100F0E]"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Python 3 (.py)
          </button>
        </div>
      </div>

      {/* Templates rápidos */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
          Exemplos:
        </span>
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => {
              setLanguage(tpl.lang);
              setCode(tpl.code);
              setShareMsg(null);
            }}
            className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
          >
            {tpl.label}
          </button>
        ))}
      </div>

      {shareMsg && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            shareMsg.type === "success"
              ? "border-sage/40 bg-sage/10 text-sage"
              : "border-ember/40 bg-ember/10 text-ember"
          }`}
        >
          <span>{shareMsg.text}</span>
          {shareMsg.type === "success" && (
            <Link href="/community" className="underline">
              Ver na Comunidade →
            </Link>
          )}
        </div>
      )}

      {/* Editor + Console lado a lado */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-xl border border-line-active bg-[#121110] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2.5">
            <span className="font-mono text-xs font-semibold text-ink-muted">
              main.{language === "python" ? "py" : "js"}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[11px] text-ink-muted hover:text-ink"
              >
                {copied ? <Check className="h-3 w-3 text-sage" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? "Copiado" : "Copiar"}</span>
              </button>
              <button
                type="button"
                onClick={() => setCode("")}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[11px] text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Limpar</span>
              </button>
            </div>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) =>
              handleCodeEditorKeyDown(
                e,
                code,
                setCode,
                language === "python" ? 4 : 2
              )
            }
            spellCheck={false}
            rows={15}
            className="w-full flex-1 resize-y bg-[#121110] p-4 font-mono text-xs leading-relaxed text-ink outline-none"
            placeholder={
              language === "python"
                ? 'print("Olá, DevLearn!")'
                : 'console.log("Olá, DevLearn!");'
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-4 py-3">
            <button
              type="button"
              disabled={sharing || code.trim().length < 5}
              onClick={handleShareCommunity}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:bg-hover disabled:opacity-45"
            >
              {sharing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Share2 className="h-3.5 w-3.5 text-ember" />
              )}
              <span>Postar na Comunidade</span>
            </button>

            <button
              type="button"
              disabled={running}
              onClick={runCode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110 disabled:opacity-50"
            >
              {running ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-[#100F0E]" />
              )}
              <span>Executar Código</span>
            </button>
          </div>
        </div>

        {/* Terminal de Saída */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-[#0D0C0B] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink">
              <Terminal className="h-3.5 w-3.5 text-sage" />
              Console de Saída
            </span>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="inline-flex items-center gap-1 text-[11px] text-ink-subtle hover:text-ink"
            >
              <Trash2 className="h-3 w-3" />
              <span>Limpar</span>
            </button>
          </div>

          <div className="min-h-[260px] flex-1 space-y-1.5 overflow-y-auto p-4 font-mono text-xs">
            {logs.length === 0 ? (
              <p className="text-ink-subtle">Console limpo.</p>
            ) : (
              logs.map((entry, idx) => (
                <div
                  key={idx}
                  className={`whitespace-pre-wrap break-words rounded px-2 py-1 ${
                    entry.kind === "error"
                      ? "bg-ember/15 text-ember"
                      : entry.kind === "info"
                        ? "text-ink-subtle"
                        : "text-sage"
                  }`}
                >
                  <span className="mr-2 opacity-60">
                    {entry.kind === "error" ? "✖" : entry.kind === "info" ? "ℹ" : "›"}
                  </span>
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
