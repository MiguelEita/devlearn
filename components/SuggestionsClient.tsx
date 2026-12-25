"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  Plus,
  Sparkles,
  ThumbsUp,
  Trash2,
  XCircle,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";

export type SuggestionStatus = "PENDING" | "PLANNED" | "APPROVED" | "REJECTED";

export interface TrackSuggestionItem {
  id: string;
  title: string;
  description: string;
  category: string;
  status: SuggestionStatus;
  createdAt: string;
  votesCount: number;
  votedByMe: boolean;
  canDelete: boolean;
  author: {
    id: string;
    name: string | null;
    username: string;
    avatarUrl: string | null;
    avatarColor: string;
    avatarIcon: string;
    equippedFrame: string | null;
  };
}

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Dados & IA",
  "Mobile",
  "DevOps & Cloud",
  "Fundamentos",
  "Games",
  "Outro",
];

const STATUS_META: Record<
  SuggestionStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  PENDING: {
    label: "Em votação",
    className: "border-line-active bg-elevated text-ink-muted",
    icon: Clock,
  },
  PLANNED: {
    label: "No Roadmap",
    className: "border-ochre/40 bg-ochre/10 text-ochre",
    icon: Sparkles,
  },
  APPROVED: {
    label: "Aprovada",
    className: "border-sage/40 bg-sage/10 text-sage",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Recusada",
    className: "border-ember/35 bg-ember/10 text-ember",
    icon: XCircle,
  },
};

export function SuggestionsClient({
  initialSuggestions,
  isAdmin,
}: {
  initialSuggestions: TrackSuggestionItem[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<TrackSuggestionItem[]>(initialSuggestions);
  const [filterStatus, setFilterStatus] = useState<"ALL" | SuggestionStatus>("ALL");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const visible =
    filterStatus === "ALL"
      ? suggestions
      : suggestions.filter((s) => s.status === filterStatus);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, description }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        suggestion?: TrackSuggestionItem;
        error?: string;
      };
      if (!res.ok || !data.suggestion) {
        setFeedback({
          type: "error",
          text: data.error || "Não foi possível enviar sua sugestão.",
        });
        return;
      }

      setSuggestions((prev) =>
        [data.suggestion!, ...prev].sort(
          (a, b) => b.votesCount - a.votesCount || b.createdAt.localeCompare(a.createdAt)
        )
      );
      setTitle("");
      setDescription("");
      setFeedback({
        type: "success",
        text: "Sugestão enviada! Agora a comunidade pode votar nela.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Erro de conexão ao enviar sugestão." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleVote(item: TrackSuggestionItem) {
    if (busyId) return;
    setBusyId(item.id);
    // Atualização otimista
    const optimisticVoted = !item.votedByMe;
    const optimisticCount = Math.max(0, item.votesCount + (optimisticVoted ? 1 : -1));
    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === item.id
          ? { ...s, votedByMe: optimisticVoted, votesCount: optimisticCount }
          : s
      )
    );
    try {
      const res = await fetch("/api/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TOGGLE_VOTE", suggestionId: item.id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        votedByMe?: boolean;
        votesCount?: number;
      };
      if (!res.ok) {
        setSuggestions((prev) =>
          prev.map((s) => (s.id === item.id ? item : s))
        );
        return;
      }
      setSuggestions((prev) =>
        prev
          .map((s) =>
            s.id === item.id
              ? {
                  ...s,
                  votedByMe: data.votedByMe ?? optimisticVoted,
                  votesCount: data.votesCount ?? optimisticCount,
                }
              : s
          )
          .sort((a, b) => b.votesCount - a.votesCount || b.createdAt.localeCompare(a.createdAt))
      );
    } catch {
      setSuggestions((prev) => prev.map((s) => (s.id === item.id ? item : s)));
    } finally {
      setBusyId(null);
    }
  }

  async function handleChangeStatus(suggestionId: string, status: SuggestionStatus) {
    if (!isAdmin || busyId) return;
    setBusyId(suggestionId);
    try {
      const res = await fetch("/api/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SET_STATUS", suggestionId, status }),
      });
      if (res.ok) {
        setSuggestions((prev) =>
          prev.map((s) => (s.id === suggestionId ? { ...s, status } : s))
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(suggestionId: string) {
    if (busyId) return;
    setBusyId(suggestionId);
    try {
      const res = await fetch(`/api/suggestions?id=${encodeURIComponent(suggestionId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSuggestions((prev) => prev.filter((s) => s.id !== suggestionId));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <section className="rounded-xl border border-line-active bg-[#141312] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-ochre/40 bg-ochre/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ochre">
            <Lightbulb className="h-3.5 w-3.5" />
            SUGESTÕES DE TRILHAS
          </span>
          <span className="rounded-md border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
            {suggestions.length} ideia(s) da comunidade
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
          Qual trilha você quer ver no DevLearn?
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Envie sugestões de novas linguagens, frameworks ou carreiras e vote nas ideias de outros
          devs. As trilhas mais votadas sobem para o nosso roadmap oficial!
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Formulário de Nova Sugestão */}
        <section className="rounded-xl border border-line bg-surface p-5 lg:col-span-5 lg:self-start">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Plus className="h-4 w-4 text-ember" />
            <span>Sugerir Nova Trilha</span>
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Ex.: React &amp; Next.js, TypeScript Avançado, Java &amp; Spring, Docker, C# para Games...
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="suggestion-title"
                className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle"
              >
                Nome da Trilha
              </label>
              <input
                id="suggestion-title"
                type="text"
                required
                minLength={3}
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: TypeScript do Zero ao Avançado"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-ember"
              />
            </div>

            <div>
              <label
                htmlFor="suggestion-category"
                className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle"
              >
                Área / Categoria
              </label>
              <select
                id="suggestion-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-ember"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="suggestion-desc"
                className="mb-1 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle"
              >
                O que deveria ter nessa trilha?
              </label>
              <textarea
                id="suggestion-desc"
                required
                minLength={10}
                maxLength={400}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Conte quais módulos, projetos práticos ou temas seriam mais úteis para você..."
                className="w-full resize-y rounded-lg border border-line bg-canvas px-3 py-2 text-xs leading-relaxed text-ink outline-none focus:border-ember"
              />
              <p className="mt-1 text-right font-mono text-[10px] text-ink-subtle">
                {description.length}/400
              </p>
            </div>

            {feedback && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  feedback.type === "success"
                    ? "border-sage/40 bg-sage/10 text-sage"
                    : "border-ember/40 bg-ember/10 text-ember"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Lightbulb className="h-3.5 w-3.5" />
              )}
              <span>Enviar Sugestão</span>
            </button>
          </form>
        </section>

        {/* Lista de Sugestões + Votação */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">Mais votadas pela comunidade</h2>
            <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1 font-mono text-[11px]">
              {(["ALL", "PENDING", "PLANNED", "APPROVED"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    filterStatus === st
                      ? "bg-elevated text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {st === "ALL"
                    ? "Todas"
                    : st === "PENDING"
                      ? "Em votação"
                      : st === "PLANNED"
                        ? "Roadmap"
                        : "Aprovadas"}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-active bg-surface/60 p-8 text-center">
              <Lightbulb className="mx-auto h-7 w-7 text-ochre" />
              <p className="mt-2 text-sm font-semibold text-ink">
                Nenhuma sugestão nesta categoria ainda.
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Seja o primeiro a sugerir uma trilha no formulário ao lado!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((item) => {
                const stMeta = STATUS_META[item.status];
                const StIcon = stMeta.icon;
                return (
                  <article
                    key={item.id}
                    className="flex items-start gap-3.5 rounded-xl border border-line bg-surface p-4 transition hover:border-line-active"
                  >
                    {/* Botão de Voto */}
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleVote(item)}
                      className={`flex w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 font-mono transition ${
                        item.votedByMe
                          ? "border-ember bg-ember/15 text-ember"
                          : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                      }`}
                      title={item.votedByMe ? "Remover voto" : "Apoiar esta trilha"}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      <span className="text-xs font-bold">{item.votesCount}</span>
                    </button>

                    {/* Conteúdo */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                          {item.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${stMeta.className}`}
                        >
                          <StIcon className="h-3 w-3" />
                          {stMeta.label}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <Link
                          href={`/u/${item.author.username}`}
                          className="inline-flex items-center gap-2 text-[11px] text-ink-subtle hover:text-ink"
                        >
                          <UserAvatar
                            name={item.author.name}
                            username={item.author.username}
                            avatarUrl={item.author.avatarUrl}
                            avatarColor={item.author.avatarColor}
                            avatarIcon={item.author.avatarIcon}
                            avatarFrame={item.author.equippedFrame}
                            size="xs"
                          />
                          <span>
                            Sugerido por{" "}
                            <strong className="text-ink-muted">
                              {item.author.name || item.author.username}
                            </strong>
                          </span>
                        </Link>

                        <div className="flex items-center gap-2">
                          {isAdmin && (
                            <select
                              aria-label="Alterar status da sugestão"
                              value={item.status}
                              disabled={busyId === item.id}
                              onChange={(e) =>
                                handleChangeStatus(
                                  item.id,
                                  e.target.value as SuggestionStatus
                                )
                              }
                              className="rounded border border-ochre/35 bg-canvas px-2 py-1 font-mono text-[10px] text-ochre outline-none"
                            >
                              <option value="PENDING">Em votação</option>
                              <option value="PLANNED">No Roadmap</option>
                              <option value="APPROVED">Aprovada</option>
                              <option value="REJECTED">Recusada</option>
                            </select>
                          )}

                          {item.canDelete && (
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleDelete(item.id)}
                              title="Excluir sugestão"
                              className="rounded border border-line bg-canvas p-1.5 text-ink-subtle transition hover:border-ember hover:text-ember"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
