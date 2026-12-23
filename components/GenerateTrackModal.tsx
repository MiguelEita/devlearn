"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Upload,
  Wand2,
  X,
} from "lucide-react";

const TOPIC_SUGGESTIONS = [
  "Estruturas de Dados e Pilhas",
  "HTML e CSS Moderno",
  "SQL e Consultas Relacionais",
  "Git e GitHub na Prática",
  "React Hooks do Zero",
];

const LEVELS = ["Iniciante", "Intermediário", "Avançado"];
const MAX_SOURCE_CHARS = 15000;

export function GenerateTrackModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"topic" | "file">("file");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Iniciante");

  const [fileName, setFileName] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<string | null>(null);
  const [sourceMaterial, setSourceMaterial] = useState("");
  const [extracting, setExtracting] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successTitle, setSuccessTitle] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setOpen(false);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading && !extracting) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, extracting]);

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reseta o input para permitir reenviar o mesmo arquivo após erro
    e.target.value = "";
    if (!file) return;

    setError(null);
    setFileMeta(null);

    if (file.size > 4 * 1024 * 1024) {
      setError("O arquivo excede o limite de 4 MB.");
      return;
    }

    setExtracting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/tracks/extract", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        fileName?: string;
        fileType?: string;
        pages?: number;
        text?: string;
        charCount?: number;
        truncated?: boolean;
        error?: string;
      };

      if (!res.ok || !data.text) {
        setFileName(null);
        setSourceMaterial("");
        setError(data.error || "Não foi possível extrair texto do arquivo.");
        return;
      }

      setFileName(data.fileName || file.name);
      setSourceMaterial(data.text);

      const details: string[] = [];
      if (data.fileType) details.push(data.fileType.toUpperCase());
      if (data.pages) details.push(`${data.pages} pág.`);
      if (data.charCount) details.push(`${data.charCount.toLocaleString("pt-BR")} chars`);
      if (data.truncated) details.push("resumido ao limite");
      setFileMeta(details.join(" • "));

      if (!topic.trim()) {
        const cleanTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        setTopic(cleanTitle);
      }
    } catch {
      setError("Falha de conexão ao ler o arquivo no servidor.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = topic.trim();

    if (tab === "file" && sourceMaterial.trim().length < 20) {
      setError("Envie um arquivo (PDF, DOCX, MD, TXT ou código) ou cole o material abaixo.");
      return;
    }

    if (trimmed.length < 3) {
      setError("Digite um título ou tema com pelo menos 3 caracteres.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessTitle(null);

    try {
      const res = await fetch("/api/tracks/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: trimmed,
          level,
          sourceMaterial: tab === "file" ? sourceMaterial.trim() : undefined,
          fileName: tab === "file" ? fileName ?? undefined : undefined,
        }),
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
      setSourceMaterial("");
      setFileName(null);
      setFileMeta(null);
      router.refresh();

      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setOpen(false);
        setSuccessTitle(null);
        closeTimerRef.current = null;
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
          if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
          setError(null);
          setSuccessTitle(null);
          setOpen(true);
        }}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-active bg-elevated px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ember hover:bg-hover active:scale-[0.99]"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        <span>Criar Trilha (PDF / Tema)</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget && !loading && !extracting) {
                setOpen(false);
              }
            }}
          >
            <div className="relative my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-line-active bg-surface p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => !loading && !extracting && setOpen(false)}
              disabled={loading || extracting}
              aria-label="Fechar modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-active bg-elevated text-ember">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <h2 id="ai-modal-title" className="text-base font-bold text-ink">
                  Gerar Trilha a partir de Arquivo ou Tema
                </h2>
                <p className="text-xs text-ink-muted">
                  Suba um PDF, Word (.docx), Markdown ou texto da sua matéria para virar trilha.
                </p>
              </div>
            </div>

            {/* Abas: De Arquivo | Por Tema */}
            <div className="mb-4 grid grid-cols-2 rounded-lg border border-line bg-canvas p-1 text-xs font-semibold">
              <button
                type="button"
                disabled={loading || extracting}
                onClick={() => {
                  setTab("file");
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 transition ${
                  tab === "file" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Upload className="h-3.5 w-3.5 text-ember" />
                <span>De Arquivo (PDF / DOCX)</span>
              </button>
              <button
                type="button"
                disabled={loading || extracting}
                onClick={() => {
                  setTab("topic");
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 transition ${
                  tab === "topic" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Por Tema</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === "file" && (
                <div className="space-y-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-active bg-canvas px-4 py-5 text-center transition hover:border-ember">
                    {extracting ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-ember" />
                        <span className="text-xs font-semibold text-ink">
                          Extraindo texto do arquivo...
                        </span>
                      </>
                    ) : (
                      <>
                        <FileText className="h-6 w-6 text-ember" />
                        <span className="text-xs font-semibold text-ink">
                          {fileName
                            ? fileName
                            : "Clique para enviar PDF, DOCX, MD, TXT ou código"}
                        </span>
                        <span className="font-mono text-[10px] text-ink-subtle">
                          {fileMeta
                            ? fileMeta
                            : "Formatos: .pdf, .docx, .md, .txt, .py, .js, .ts, .sql (máx. 4 MB)"}
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.md,.markdown,.js,.jsx,.ts,.tsx,.py,.sql,.json,.html,.css"
                      onChange={handleFileSelect}
                      disabled={loading || extracting}
                      className="hidden"
                    />
                  </label>

                  <div>
                    <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      <span>Texto extraído (você pode revisar ou colar anotações)</span>
                      <span>
                        {sourceMaterial.length}/{MAX_SOURCE_CHARS}
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      value={sourceMaterial}
                      onChange={(e) => setSourceMaterial(e.target.value.slice(0, MAX_SOURCE_CHARS))}
                      disabled={loading || extracting}
                      placeholder="O texto do seu PDF/DOCX aparece aqui automaticamente — ou cole o conteúdo da aula..."
                      className="w-full resize-none rounded-lg border border-line-active bg-canvas p-3 font-mono text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="ai-topic-input"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted"
                >
                  {tab === "file" ? "Nome da trilha gerada" : "Tema da trilha"}
                </label>
                <input
                  id="ai-topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={loading || extracting}
                  placeholder={
                    tab === "file"
                      ? "Ex: Revisão de Prova — Estruturas de Dados"
                      : "Ex: Estruturas de Dados ou Git na Prática"
                  }
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none transition focus:border-ember disabled:opacity-60"
                />
              </div>

              {tab === "topic" && (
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
              )}

              <div>
                <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Nível
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={loading || extracting}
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
                  disabled={loading || extracting}
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted transition hover:bg-elevated hover:text-ink disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || extracting}
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Montando trilha...</span>
                    </>
                  ) : (
                    <span>Gerar Trilha</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
