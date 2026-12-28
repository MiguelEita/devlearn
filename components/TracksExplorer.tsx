"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Gamepad2,
  Layers,
  Lightbulb,
  Loader2,
  Lock,
  LogOut,
  Menu,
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

function getInitialOpenModuleIds(track: DashboardTrackItem | null): Set<string> {
  if (!track || track.modules.length === 0) return new Set();
  const modWithNext = track.modules.find((m) => m.lessons.some((l) => !l.completed));
  return new Set([(modWithNext ?? track.modules[0]).id]);
}

export function TracksExplorer({ tracks, activeTrackId }: TracksExplorerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [currentActiveId, setCurrentActiveId] = useState<string | null>(activeTrackId);
  const [busyTrackId, setBusyTrackId] = useState<string | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [showCatalog, setShowCatalog] = useState(!activeTrackId);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [prevActiveProp, setPrevActiveProp] = useState<string | null>(activeTrackId);
  if (prevActiveProp !== activeTrackId) {
    setPrevActiveProp(activeTrackId);
    setCurrentActiveId(activeTrackId);
    if (!activeTrackId) setShowCatalog(true);
  }

  const activeTrackObj = currentActiveId
    ? tracks.find((t) => t.id === currentActiveId) ?? null
    : null;

  const [openModuleIds, setOpenModuleIds] = useState<Set<string>>(() =>
    getInitialOpenModuleIds(activeTrackObj)
  );

  // Fecha o menu "3 barrinhas" da trilha ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!optionsMenuOpen) return;
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOptionsMenuOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOptionsMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [optionsMenuOpen]);

  function toggleModule(moduleId: string) {
    setOpenModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  function toggleAllModules(track: DashboardTrackItem) {
    const allOpen = track.modules.every((m) => openModuleIds.has(m.id));
    if (allOpen) {
      setOpenModuleIds(new Set());
    } else {
      setOpenModuleIds(new Set(track.modules.map((m) => m.id)));
    }
    setOptionsMenuOpen(false);
  }

  async function handleStartTrack(trackId: string) {
    setBusyTrackId(trackId);
    setTrackError(null);
    const previous = currentActiveId;
    setCurrentActiveId(trackId);
    const chosen = tracks.find((t) => t.id === trackId) ?? null;
    setOpenModuleIds(getInitialOpenModuleIds(chosen));
    setShowCatalog(false);

    try {
      const res = await fetch("/api/tracks/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setCurrentActiveId(previous);
        setShowCatalog(!previous);
        setTrackError(data.error || "Não foi possível iniciar esta trilha.");
        return;
      }
      router.refresh();
    } catch {
      setCurrentActiveId(previous);
      setShowCatalog(!previous);
      setTrackError("Erro de conexão ao ativar a trilha.");
    } finally {
      setBusyTrackId(null);
    }
  }

  async function handleLeaveTrack(trackTitle: string) {
    setOptionsMenuOpen(false);
    const confirmed = window.confirm(
      `Deseja sair da trilha "${trackTitle}" para escolher outra?\n\nTodo o seu XP e lições concluídas ficam salvos se você voltar depois, e o Modo Escritório 2D mudará para a próxima trilha escolhida.`
    );
    if (!confirmed) return;

    setBusyTrackId("leaving");
    setTrackError(null);
    const previous = currentActiveId;
    setCurrentActiveId(null);
    setShowCatalog(true);

    try {
      const res = await fetch("/api/tracks/active", { method: "DELETE" });
      if (!res.ok) {
        setCurrentActiveId(previous);
        setShowCatalog(false);
        setTrackError("Não foi possível sair da trilha.");
        return;
      }
      router.refresh();
    } catch {
      setCurrentActiveId(previous);
      setShowCatalog(false);
      setTrackError("Erro de conexão ao sair da trilha.");
    } finally {
      setBusyTrackId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filteredCatalogTracks = tracks
    .filter((track) => {
      if (!query) return true;
      return (
        track.title.toLowerCase().includes(query) ||
        track.description.toLowerCase().includes(query) ||
        track.modules.some(
          (m) =>
            m.title.toLowerCase().includes(query) ||
            m.lessons.some((l) => l.title.toLowerCase().includes(query))
        )
      );
    })
    .sort((a, b) => {
      if (a.id === currentActiveId) return -1;
      if (b.id === currentActiveId) return 1;
      return 0;
    });

  // =========================================================================
  // MODO FOCADO: Trilha Ativa limpa com Módulos Recolhíveis + Menu "3 barrinhas"
  // =========================================================================
  if (activeTrackObj && !showCatalog) {
    const allLessons = activeTrackObj.modules.flatMap((m) => m.lessons);
    const completedCount = allLessons.filter((l) => l.completed).length;
    const totalLessons = allLessons.length;
    const percent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
    const nextLesson = allLessons.find((l) => !l.completed);
    const allModulesOpen = activeTrackObj.modules.every((m) =>
      openModuleIds.has(m.id)
    );

    return (
      <section className="space-y-4">
        {trackError && (
          <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-2.5 text-xs font-medium text-ember">
            {trackError}
          </p>
        )}

        <article className="rounded-xl border border-line-active bg-surface">
          {/* Cabeçalho limpo da Trilha Ativa */}
          <div className="border-b border-line p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-md border border-sage/40 bg-sage/15 px-2 py-0.5 font-mono text-[11px] font-bold text-sage">
                    <CheckCircle2 className="h-3 w-3" />
                    Sua Trilha Ativa
                  </span>
                  <span className="font-mono text-ink-subtle">
                    {activeTrackObj.modules.length} módulos • {totalLessons} lições
                  </span>
                </div>

                <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {activeTrackObj.title}
                </h2>
                <p className="max-w-2xl text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {activeTrackObj.description}
                </p>
              </div>

              {/* Ação principal + Botão "3 Barrinhas" (Opções da Trilha) */}
              <div className="flex shrink-0 items-center gap-2 self-start">
                {nextLesson ? (
                  <Link
                    href={`/lesson/${nextLesson.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover"
                  >
                    <span>
                      {completedCount === 0 ? "Começar Lição 1" : "Continuar"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : totalLessons > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-sage/40 bg-sage/15 px-3.5 py-2 text-xs font-bold text-sage">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Trilha Concluída!
                  </span>
                ) : null}

                {/* Menu "3 Barrinhas" da Trilha */}
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setOptionsMenuOpen((prev) => !prev)}
                    aria-label="Opções da trilha"
                    aria-expanded={optionsMenuOpen}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      optionsMenuOpen
                        ? "border-ember bg-elevated text-ink"
                        : "border-line-active bg-elevated text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Menu className="h-4 w-4" />
                    <span>Opções</span>
                  </button>

                  {optionsMenuOpen && (
                    <div className="absolute right-0 top-11 z-30 w-64 overflow-hidden rounded-xl border border-line-active bg-[#151413] p-1.5 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          setShowCatalog(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-elevated"
                      >
                        <Compass className="h-3.5 w-3.5 text-ochre" />
                        <span>Ver todas as trilhas ({tracks.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleAllModules(activeTrackObj)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-elevated"
                      >
                        <Layers className="h-3.5 w-3.5 text-sage" />
                        <span>
                          {allModulesOpen
                            ? "Recolher todos os módulos"
                            : "Expandir todos os módulos"}
                        </span>
                      </button>

                      <Link
                        href="/office"
                        onClick={() => setOptionsMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition hover:bg-elevated"
                      >
                        <Gamepad2 className="h-3.5 w-3.5 text-ember" />
                        <span>Escritório 2D desta trilha</span>
                      </Link>

                      <Link
                        href="/suggestions"
                        onClick={() => setOptionsMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition hover:bg-elevated"
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-ochre" />
                        <span>Sugerir nova trilha</span>
                      </Link>

                      <div className="my-1 border-t border-line" />

                      <button
                        type="button"
                        disabled={busyTrackId !== null}
                        onClick={() => handleLeaveTrack(activeTrackObj.title)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ember transition hover:bg-ember/10 disabled:opacity-50"
                      >
                        {busyTrackId === "leaving" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <LogOut className="h-3.5 w-3.5" />
                        )}
                        <span>Sair desta trilha para trocar</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Barra de Progresso */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-ink-muted">
                  {completedCount} de {totalLessons} lições concluídas
                </span>
                <span className="font-mono font-semibold text-ink">{percent}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-sage transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Módulos em formato Acordeão (apenas o módulo atual aberto por padrão!) */}
          <div className="divide-y divide-line">
            {activeTrackObj.modules.map((mod) => {
              const modCompleted = mod.lessons.filter((l) => l.completed).length;
              const modAllDone =
                mod.lessons.length > 0 && modCompleted === mod.lessons.length;
              const isModOpen = openModuleIds.has(mod.id);
              const hasNext = mod.lessons.some((l) => l.id === nextLesson?.id);

              return (
                <div key={mod.id}>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-elevated/40 sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                          modAllDone
                            ? "border-sage/40 bg-sage/15 text-sage"
                            : hasNext
                              ? "border-ember/45 bg-ember/15 text-ember"
                              : "border-line-active bg-elevated text-ink-muted"
                        }`}
                      >
                        {modAllDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          String(mod.order).padStart(2, "0")
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-ink">{mod.title}</h3>
                          {hasNext && (
                            <span className="rounded bg-ember/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ember">
                              ATUAL
                            </span>
                          )}
                        </div>
                        {mod.description && (
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {mod.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-mono text-xs text-ink-subtle">
                        {modCompleted}/{mod.lessons.length}
                      </span>
                      {isModOpen ? (
                        <ChevronUp className="h-4 w-4 text-ink-muted" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-ink-muted" />
                      )}
                    </div>
                  </button>

                  {isModOpen && (
                    <div className="grid grid-cols-1 gap-3 border-t border-line/60 bg-canvas/40 p-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
                      {mod.lessons.map((lesson) => {
                        const diff = DIFFICULTY_STYLES[lesson.difficulty];
                        const isNext = nextLesson?.id === lesson.id;

                        return (
                          <Link
                            key={lesson.id}
                            href={`/lesson/${lesson.id}`}
                            className={`group flex flex-col justify-between rounded-xl border p-4 transition ${
                              lesson.completed
                                ? "border-sage/30 bg-[#141916] hover:border-sage/55"
                                : isNext
                                  ? "border-ember/55 bg-elevated/90 hover:border-ember"
                                  : "border-line bg-surface hover:border-line-active hover:bg-elevated/50"
                            }`}
                          >
                            <div>
                              <div className="mb-2.5 flex items-center justify-between gap-2">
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
                                <h4 className="text-sm font-semibold leading-snug text-ink">
                                  {lesson.order}. {lesson.title}
                                </h4>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                              {lesson.completed ? (
                                <span className="inline-flex items-center gap-1.5 font-medium text-sage">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Concluída
                                </span>
                              ) : isNext ? (
                                <span className="inline-flex items-center gap-1.5 font-semibold text-ember">
                                  <Circle className="h-2.5 w-2.5 fill-ember" />
                                  Próxima lição
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-ink-subtle">
                                  <Circle className="h-2.5 w-2.5" />
                                  Disponível
                                </span>
                              )}

                              <span className="inline-flex items-center gap-1 font-medium text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink">
                                {lesson.completed ? "Revisar" : "Estudar"}
                                <ArrowRight className="h-3 w-3" />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>
    );
  }

  // =========================================================================
  // MODO CATÁLOGO: Escolha limpa de Trilha (2 colunas, sem poluição visual)
  // =========================================================================
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {activeTrackObj && (
            <button
              type="button"
              onClick={() => setShowCatalog(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ember"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar à minha trilha</span>
            </button>
          )}
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              {activeTrackObj ? "Todas as Trilhas Disponíveis" : "Escolha sua Trilha para Começar"}
            </h2>
            <p className="text-xs text-ink-muted">
              Você cursa 1 trilha por vez — e seu Escritório 2D acompanha a trilha escolhida.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar trilha..."
              className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder-ink-subtle outline-none transition focus:border-line-active"
            />
          </div>
          <Link
            href="/suggestions"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 text-xs font-semibold text-ochre transition hover:border-ochre"
            title="Sugerir nova trilha"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sugerir</span>
          </Link>
        </div>
      </div>

      {trackError && (
        <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-2.5 text-xs font-medium text-ember">
          {trackError}
        </p>
      )}

      {filteredCatalogTracks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-active bg-surface p-8 text-center text-xs text-ink-muted">
          Nenhuma trilha encontrada para &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCatalogTracks.map((track) => {
            const allLessons = track.modules.flatMap((m) => m.lessons);
            const completedCount = allLessons.filter((l) => l.completed).length;
            const totalLessons = allLessons.length;
            const percent =
              totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
            const isActive = currentActiveId === track.id;
            const isLockedByOther = Boolean(currentActiveId && currentActiveId !== track.id);

            return (
              <article
                key={track.id}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-5 transition ${
                  isActive
                    ? "border-sage/50 bg-[#131915]"
                    : "border-line bg-surface hover:border-line-active"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-ink-subtle">
                      {track.modules.length} módulos • {totalLessons} lições
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded bg-sage/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sage">
                        <CheckCircle2 className="h-3 w-3" />
                        ATIVA
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-ink">{track.title}</h3>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {track.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-ink-subtle">
                        {completedCount}/{totalLessons} concluídas
                      </span>
                      <span className="font-semibold text-ink">{percent}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-sage transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {isActive ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowCatalog(false)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-3.5 py-2 text-xs font-bold text-[#100F0E] hover:brightness-110"
                        >
                          <span>Abrir Lições</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busyTrackId !== null}
                          onClick={() => handleLeaveTrack(track.title)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink-muted hover:border-ember hover:text-ember"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sair</span>
                        </button>
                      </>
                    ) : isLockedByOther ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-subtle">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Saia da trilha atual para trocar</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyTrackId !== null}
                        onClick={() => handleStartTrack(track.id)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                      >
                        {busyTrackId === track.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        <span>Iniciar esta Trilha</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
