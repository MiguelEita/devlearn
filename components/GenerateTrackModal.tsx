"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Plus, Wand2, X } from "lucide-react";

const TOPIC_SUGGESTIONS = [
  "Python para Análise de Dados",
  "React Hooks na Prática",
  "SQL e Consultas Relacionais",
  "TypeScript Avançado",
  "Docker e Containers para Devs",
];

const LEVELS = ["Iniciante", "Intermediário", "Avançado"];

export function GenerateTrackModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Iniciante");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successTitle, setSuccessTitle] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 3) {
      setError("Digite um tema com pelo menos 3 caracteres.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessTitle(null);

    try {
      const res = await fetch("/api/tracks/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed, level }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        track?: { title: string };
      };

      if (!res.ok) {
        setError(data.error || "Não foi possível gerar a trilha. Tente novamente.");
        return;
      }

      setSuccessTitle(data.track?.title || trimmed);
      setTopic("");
      router.refresh();

      setTimeout(() => {
        setOpen(false);
        setSuccessTitle(null);
      }, 1200);
    } catch {
      setError("Falha de conexão ao contatar o servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setSuccessTitle(null);
          setOpen(true);
        }}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-active bg-elevated px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ember hover:bg-hover active:scale-[0.99]"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        <span>Nova Trilha (IA)</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-xl border border-line-active bg-surface p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => !loading && setOpen(false)}
              disabled={loading}
              aria-label="Fechar modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-active bg-elevated text-ember">
                <Wand2 className="h-4 w-4" />
              </div>
              <div>
                <h2 id="ai-modal-title" className="text-base font-bold text-ink">
                  Montar Trilha Sob Demanda
                </h2>
                <p className="text-xs text-ink-muted">
                  Informe o assunto para estruturar módulos, teoria e exercícios práticos.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="ai-topic-input"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted"
                >
                  Tema da trilha
                </label>
                <input
                  id="ai-topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={loading}
                  placeholder="Ex: Python para Análise de Dados ou React Hooks"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none transition focus:border-ember disabled:opacity-60"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TOPIC_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => setTopic(suggestion)}
                    className="rounded-md border border-line bg-elevated px-2.5 py-1 text-xs text-ink-muted transition hover:border-line-active hover:text-ink disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <div>
                <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Nível
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={loading}
                      onClick={() => setLevel(lvl)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        level === lvl
                          ? "border-ember bg-ember/15 text-ink"
                          : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ink">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <span>{error}</span>
                </div>
              )}

              {successTitle && (
                <div className="flex items-center gap-2.5 rounded-lg border border-sage/40 bg-sage/10 p-3 text-xs font-medium text-sage">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Trilha &ldquo;{successTitle}&rdquo; criada com sucesso!</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Montando trilha...</span>
                    </>
                  ) : (
                    <span>Criar Trilha</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
