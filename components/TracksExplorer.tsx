"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Loader2,
  Lock,
  LogOut,
  Play,
  Search,
  Zap,
} from "lucide-react";

export interface DashboardLessonItem {
  id: string;
  title: string;
  order: number;
  xpReward: number;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  completed: boolean;
}

export interface DashboardModuleItem {
  id: string;
  title: string;
  description: string | null;
  order: number;
  lessons: DashboardLessonItem[];
}

export interface DashboardTrackItem {
  id: string;
  title: string;
  description: string;
  slug: string;
  isAiGenerated: boolean;
  modules: DashboardModuleItem[];
}

interface TracksExplorerProps {
  tracks: DashboardTrackItem[];
  activeTrackId: string | null;
}

const DIFFICULTY_STYLES: Record<
  DashboardLessonItem["difficulty"],
  { label: string; className: string }
> = {
  EASY: {
    label: "Fácil",
    className: "border-sage/30 bg-sage/10 text-sage",
  },
  MEDIUM: {
    label: "Médio",
    className: "border-ochre/30 bg-ochre/10 text-ochre",
  },
  HARD: {
    label: "Difícil",
    className: "border-ember/35 bg-ember/10 text-ember",
  },
};

export function TracksExplorer({ tracks, activeTrackId }: TracksExplorerProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "official" | "ai">("all");
  const [search, setSearch] = useState("");
  const [currentActiveId, setCurrentActiveId] = useState<string | null>(activeTrackId);
  const [busyTrackId, setBusyTrackId] = useState<string | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const [prevActiveProp, setPrevActiveProp] = useState<string | null>(activeTrackId);
  if (prevActiveProp !== activeTrackId) {
    setPrevActiveProp(activeTrackId);
    setCurrentActiveId(activeTrackId);
  }

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    if (activeTrackId) return new Set([activeTrackId]);
    return new Set(tracks.length > 0 ? [tracks[0].id] : []);
  });

  function toggleTrack(trackId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  }

  async function handleStartTrack(trackId: string) {
    setBusyTrackId(trackId);
    setTrackError(null);
    const previous = currentActiveId;
    setCurrentActiveId(trackId);
    setExpandedIds(new Set([trackId]));

    try {
      const res = await fetch("/api/tracks/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setCurrentActiveId(previous);
        setTrackError(data.error || "Não foi possível iniciar esta trilha.");
        return;
      }
      router.refresh();
    } catch {
      setCurrentActiveId(previous);
      setTrackError("Erro de conexão ao ativar a trilha.");
    } finally {
      setBusyTrackId(null);
    }
  }

  async function handleLeaveTrack(trackTitle: string) {
    const confirmed = window.confirm(
      `Deseja sair da trilha "${trackTitle}" para escolher outra?\n\nTodo o seu XP e lições concluídas ficam salvos se você voltar depois, e o Modo Escritório 2D mudará para a próxima trilha que você escolher.`
    );
    if (!confirmed) return;

    setBusyTrackId("leaving");
    setTrackError(null);
    const previous = currentActiveId;
    setCurrentActiveId(null);

    try {
      const res = await fetch("/api/tracks/active", { method: "DELETE" });
      if (!res.ok) {
        setCurrentActiveId(previous);
        setTrackError("Não foi possível sair da trilha.");
        return;
      }
      router.refresh();
    } catch {
      setCurrentActiveId(previous);
      setTrackError("Erro de conexão ao sair da trilha.");
    } finally {
      setBusyTrackId(null);
    }
  }

  const query = search.trim().toLowerCase();

  const filteredTracks = tracks
    .filter((track) => {
      if (filter === "official" && track.isAiGenerated) return false;
      if (filter === "ai" && !track.isAiGenerated) return false;
      if (!query) return true;
      const matchesTrack =
        track.title.toLowerCase().includes(query) ||
        track.description.toLowerCase().includes(query);
      const matchesLesson = track.modules.some(
        (m) =>
          m.title.toLowerCase().includes(query) ||
          m.lessons.some((l) => l.title.toLowerCase().includes(query))
      );
      return matchesTrack || matchesLesson;
    })
    // Mantém a trilha ativa sempre no topo
    .sort((a, b) => {
      if (a.id === currentActiveId) return -1;
      if (b.id === currentActiveId) return 1;
      return 0;
    });

  const activeTrackObj = currentActiveId
    ? tracks.find((t) => t.id === currentActiveId) ?? null
    : null;
  const aiCount = tracks.filter((t) => t.isAiGenerated).length;
  const officialCount = tracks.length - aiCount;

  return (
    <section className="space-y-5">
      {/* Banner do modo 1 Trilha por vez */}
      {activeTrackObj ? (
        <div className="flex flex-col gap-3 rounded-xl border border-sage/35 bg-[#131915] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sage/40 bg-sage/15 text-sage">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sage">
                Trilha Ativa (1 por vez)
              </p>
              <p className="text-sm font-semibold text-ink">
                Você está cursando <span className="text-sage">{activeTrackObj.title}</span> — seu
                Modo Escritório 2D está configurado para esta trilha!
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busyTrackId !== null}
            onClick={() => handleLeaveTrack(activeTrackObj.title)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line-active bg-surface px-3 py-2 text-xs font-semibold text-ink-muted transition hover:border-ember/50 hover:text-ember disabled:opacity-50"
          >
            {busyTrackId === "leaving" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Sair da Trilha</span>
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-ochre/35 bg-[#1B1711] p-4">
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-ochre" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ochre">
              Escolha sua trilha atual
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              Você pode cursar <strong className="text-ink">1 trilha por vez</strong>. Clique em{" "}
              <strong className="text-ink">&ldquo;Iniciar Trilha&rdquo;</strong> abaixo para
              desbloquear as lições e adaptar o Escritório 2D para aquela tecnologia. Para trocar
              depois, basta sair da trilha atual (seu progresso nunca é perdido!).
            </p>
          </div>
        </div>
      )}

      {trackError && (
        <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-2.5 text-xs font-medium text-ember">
          {trackError}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-bold tracking-tight text-ink">Trilhas de Estudo</h2>
          <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-md px-2.5 py-1 transition ${
                filter === "all"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Todas ({tracks.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("official")}
              className={`rounded-md px-2.5 py-1 transition ${
                filter === "official"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Oficiais ({officialCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("ai")}
              className={`rounded-md px-2.5 py-1 transition ${
                filter === "ai"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Sob demanda ({aiCount})
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar trilhas ou lições..."
            className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder-ink-subtle outline-none transition focus:border-line-active focus:bg-elevated"
          />
        </div>
      </div>

      {filteredTracks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-active bg-surface p-10 text-center">
          <p className="text-sm font-semibold text-ink">
            Nenhuma trilha encontrada para esse filtro.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Tente outro termo ou crie uma nova trilha personalizada no botão acima.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredTracks.map((track) => {
            const allLessons = track.modules.flatMap((m) => m.lessons);
            const completedCount = allLessons.filter((l) => l.completed).length;
            const totalLessons = allLessons.length;
            const percent =
              totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
            const nextLesson = allLessons.find((l) => !l.completed);
            const isActive = currentActiveId === track.id;
            const isLockedByOther = Boolean(currentActiveId && currentActiveId !== track.id);
            const isExpanded = Boolean(query) || expandedIds.has(track.id);

            return (
              <article
                key={track.id}
                className={`overflow-hidden rounded-xl border bg-surface transition ${
                  isActive
                    ? "border-sage/50"
                    : isLockedByOther
                      ? "border-line opacity-80"
                      : "border-line"
                }`}
              >
                {/* Cabeçalho da Trilha */}
                <div className={`${isExpanded ? "border-b border-line" : ""} p-6`}>
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {isActive && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-sage/40 bg-sage/15 px-2 py-0.5 font-mono text-[11px] font-bold text-sage">
                            <CheckCircle2 className="h-3 w-3" />
                            Em andamento
                          </span>
                        )}
                        <span
                          className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                            track.isAiGenerated
                              ? "border-cobalt/30 bg-cobalt/10 text-cobalt"
                              : "border-line-active bg-elevated text-ink-muted"
                          }`}
                        >
                          {track.isAiGenerated ? "Trilha Sob Demanda" : "Trilha Oficial"}
                        </span>
                        <span className="font-mono text-ink-subtle">
                          {track.modules.length} módulos • {totalLessons} lições
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleTrack(track.id)}
                        className="text-left text-xl font-bold tracking-tight text-ink transition hover:text-ember"
                      >
                        {track.title}
                      </button>
                      <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
                        {track.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                      <button
                        type="button"
                        onClick={() => toggleTrack(track.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
                      >
                        <span>{isExpanded ? "Recolher" : "Ver módulos"}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {isActive ? (
                        nextLesson ? (
                          <Link
                            href={`/lesson/${nextLesson.id}`}
                            className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-white"
                          >
                            <span>
                              {completedCount === 0 ? "Começar Trilha" : "Continuar Trilha"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : totalLessons > 0 ? (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-sage/35 bg-sage/10 px-3.5 py-2 text-xs font-semibold text-sage">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Concluída</span>
                          </div>
                        ) : null
                      ) : isLockedByOther ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-subtle">
                          <Lock className="h-3.5 w-3.5" />
                          <span>Saia da trilha atual</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyTrackId !== null}
                          onClick={() => handleStartTrack(track.id)}
                          className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                        >
                          {busyTrackId === track.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current" />
                          )}
                          <span>Iniciar Trilha</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Barra de Progresso */}
                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-ink-muted">
                        {completedCount} de {totalLessons} lições concluídas
                      </span>
                      <span className="font-mono font-semibold text-ink">{percent}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-ember transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Módulos ordenados */}
                {isExpanded && (
                  <div className="divide-y divide-line p-6">
                    {track.modules.map((mod) => {
                      const modCompleted = mod.lessons.filter((l) => l.completed).length;

                      return (
                        <div key={mod.id} className="py-6 first:pt-0 last:pb-0">
                          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line-active bg-elevated font-mono text-xs font-semibold text-ink-muted">
                                {String(mod.order).padStart(2, "0")}
                              </span>
                              <div>
                                <h4 className="text-sm font-bold text-ink">{mod.title}</h4>
                                {mod.description && (
                                  <p className="text-xs text-ink-muted">{mod.description}</p>
                                )}
                              </div>
                            </div>

                            <span className="self-start font-mono text-xs text-ink-subtle sm:self-auto">
                              {modCompleted}/{mod.lessons.length} concluídas
                            </span>
                          </div>

                          {/* Cards de Lição */}
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {mod.lessons.map((lesson) => {
                              const diff = DIFFICULTY_STYLES[lesson.difficulty];
                              const isNext = nextLesson?.id === lesson.id;

                              if (isLockedByOther) {
                                return (
                                  <div
                                    key={lesson.id}
                                    className="flex cursor-not-allowed flex-col justify-between rounded-xl border border-line bg-canvas/50 p-4 opacity-70"
                                  >
                                    <div>
                                      <div className="mb-3 flex items-center justify-between gap-2">
                                        <span
                                          className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${diff.className}`}
                                        >
                                          {diff.label}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-ochre">
                                          <Zap className="h-3 w-3" />+{lesson.xpReward} XP
                                        </span>
                                      </div>
                                      <div className="flex items-start gap-2">
                                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                                        <h5 className="text-sm font-semibold leading-snug text-ink-muted">
                                          {lesson.order}. {lesson.title}
                                        </h5>
                                      </div>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-subtle">
                                      <span>Bloqueada</span>
                                      <Lock className="h-3 w-3" />
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <Link
                                  key={lesson.id}
                                  href={`/lesson/${lesson.id}`}
                                  className={`group flex flex-col justify-between rounded-xl border p-4 transition ${
                                    lesson.completed
                                      ? "border-sage/30 bg-[#141916] hover:border-sage/55"
                                      : isNext
                                        ? "border-ember/50 bg-elevated/80 hover:border-ember"
                                        : "border-line bg-canvas/70 hover:border-line-active hover:bg-elevated/50"
                                  }`}
                                >
                                  <div>
                                    <div className="mb-3 flex items-center justify-between gap-2">
                                      <span
                                        className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${diff.className}`}
                                      >
                                        {diff.label}
                                      </span>

                                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-ochre">
                                        <Zap className="h-3 w-3" />+{lesson.xpReward} XP
                                      </span>
                                    </div>

                                    <div className="flex items-start gap-2">
                                      <BookOpen
                                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                                          lesson.completed
                                            ? "text-sage"
                                            : isNext
                                              ? "text-ember"
                                              : "text-ink-subtle group-hover:text-ink"
                                        }`}
                                      />
                                      <h5 className="text-sm font-semibold leading-snug text-ink">
                                        {lesson.order}. {lesson.title}
                                      </h5>
                                    </div>
                                  </div>

                                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                                    {lesson.completed ? (
                                      <span className="inline-flex items-center gap-1.5 font-medium text-sage">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Concluída
                                      </span>
                                    ) : isNext ? (
                                      <span className="inline-flex items-center gap-1.5 font-medium text-ember">
                                        <Circle className="h-3 w-3 fill-ember" />
                                        Próxima
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1.5 text-ink-subtle">
                                        <Circle className="h-3 w-3" />
                                        Disponível
                                      </span>
                                    )}

                                    <span className="inline-flex items-center gap-1 font-medium text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink">
                                      {lesson.completed ? "Revisar" : "Abrir"}
                                      <ArrowRight className="h-3 w-3" />
                                    </span>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
