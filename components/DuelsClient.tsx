"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  Play,
  RotateCcw,
  Swords,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { CodeBlock } from "@/components/CodeBlock";
import {
  getShuffledOptionOrder,
  type PublicLessonChallenge,
} from "@/lib/lesson-content";

export interface DuelPlayerSummary {
  id: string;
  name: string | null;
  username: string;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  weeklyXp?: number;
}

export interface DuelCardItem {
  id: string;
  trackSlug: string;
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "DECLINED";
  xpStake: number;
  challenger: DuelPlayerSummary;
  opponent: DuelPlayerSummary;
  challengerScore: number | null;
  challengerTimeMs: number | null;
  challengerDone: boolean;
  opponentScore: number | null;
  opponentTimeMs: number | null;
  opponentDone: boolean;
  winnerId: string | null;
  createdAt: string;
}

interface ActiveDuelQuestion {
  lessonId: string;
  lessonTitle: string;
  trackTitle: string;
  challenge: PublicLessonChallenge;
}

interface DuelsClientProps {
  currentUserId: string;
  duels: DuelCardItem[];
  opponents: DuelPlayerSummary[];
  initialPlayDuelId: string | null;
  initialChallengeUserId: string | null;
}

const TRACK_OPTIONS = [
  { slug: "all", label: "Misto (Todas as Trilhas)" },
  { slug: "logica-de-programacao", label: "Lógica de Programação" },
  { slug: "python-do-zero", label: "Python do Zero" },
  { slug: "fundamentos-de-javascript", label: "JavaScript Moderno" },
  { slug: "html-e-css-na-pratica", label: "HTML & CSS na Prática" },
  { slug: "git-e-github-essencial", label: "Git & GitHub Essencial" },
  { slug: "sql-e-banco-de-dados", label: "SQL & Banco de Dados" },
];

const TRACK_LABELS: Record<string, string> = {
  all: "Misto",
  "logica-de-programacao": "Lógica",
  "python-do-zero": "Python",
  "fundamentos-de-javascript": "JavaScript",
  "html-e-css-na-pratica": "HTML & CSS",
  "git-e-github-essencial": "Git & GitHub",
  "sql-e-banco-de-dados": "SQL",
};

const OPTION_LETTERS = ["A", "B", "C", "D"];

function formatSeconds(ms: number | null): string {
  if (ms === null || ms === undefined) return "--";
  return `${(ms / 1000).toFixed(1)}s`;
}

export function DuelsClient({
  currentUserId,
  duels,
  opponents,
  initialPlayDuelId,
  initialChallengeUserId,
}: DuelsClientProps) {
  const router = useRouter();

  const [selectedOpponentId, setSelectedOpponentId] = useState<string>(
    initialChallengeUserId || opponents[0]?.id || ""
  );
  const [selectedTrackSlug, setSelectedTrackSlug] = useState("all");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [busyDuelId, setBusyDuelId] = useState<string | null>(null);

  // Estado da Arena X1 (Modal interativo de 5 questões cronometradas)
  const [playingDuelId, setPlayingDuelId] = useState<string | null>(null);

  useLayoutEffect(() => {
    return () => {
      setPlayingDuelId(null);
    };
  }, []);

  useEffect(() => {
    if (!playingDuelId) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setPlayingDuelId(null);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [playingDuelId]);
  const [loadingArena, setLoadingArena] = useState(false);
  const [arenaError, setArenaError] = useState<string | null>(null);
  const [arenaMeta, setArenaMeta] = useState<{
    opponentName: string;
    trackSlug: string;
    xpStake: number;
  } | null>(null);
  const [questions, setQuestions] = useState<ActiveDuelQuestion[]>([]);
  const [arenaShuffleSeed, setArenaShuffleSeed] = useState(1);
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startedAtRef = useRef<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    score: number;
    total: number;
    timeMs: number;
    status: string;
    winnerId: string | null;
    xpAwarded: number;
    breakdown: Array<{ title?: string; correct: boolean; explanation: string }>;
  } | null>(null);

  const openArena = useCallback(
    async (duelId: string) => {
      setPlayingDuelId(duelId);
      setLoadingArena(true);
      setArenaError(null);
      setSubmitResult(null);
      setQuestions([]);
      setAnswers([]);
      setStepIdx(0);
      setElapsedMs(0);

      try {
        const res = await fetch(`/api/duels/${duelId}`, { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          duel?: {
            id: string;
            trackSlug: string;
            xpStake: number;
            alreadyPlayed: boolean;
            challenger: { id: string; name: string | null; username: string };
            opponent: { id: string; name: string | null; username: string };
          };
          questions?: ActiveDuelQuestion[];
        };

        if (!res.ok || !data.duel || !data.questions) {
          setArenaError(data.error || "Não foi possível carregar as questões do X1.");
          return;
        }
        if (data.duel.alreadyPlayed) {
          setArenaError("Você já concluiu sua rodada neste X1! Aguarde seu adversário.");
          return;
        }

        const rival =
          data.duel.challenger.id === currentUserId
            ? data.duel.opponent
            : data.duel.challenger;
        setArenaMeta({
          opponentName: rival.name || `@${rival.username}`,
          trackSlug: data.duel.trackSlug,
          xpStake: data.duel.xpStake,
        });
        setQuestions(data.questions);
        setArenaShuffleSeed(Math.floor(Math.random() * 1_000_000) + 1);
        setAnswers(new Array(data.questions.length).fill(-1));
        startedAtRef.current = Date.now();
      } catch {
        setArenaError("Erro de conexão ao abrir a Arena X1.");
      } finally {
        setLoadingArena(false);
      }
    },
    [currentUserId]
  );

  // Abre automaticamente o X1 se veio via ?play=<id>
  const autoOpenedRef = useRef<string | null>(null);
  useEffect(() => {
    if (initialPlayDuelId && autoOpenedRef.current !== initialPlayDuelId) {
      autoOpenedRef.current = initialPlayDuelId;
      const t = setTimeout(() => {
        void openArena(initialPlayDuelId);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [initialPlayDuelId, openArena]);

  // Cronômetro ao vivo durante a rodada X1
  useEffect(() => {
    if (!playingDuelId || loadingArena || submitResult || questions.length === 0) return;
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 100);
    return () => clearInterval(interval);
  }, [playingDuelId, loadingArena, submitResult, questions.length]);

  async function handleCreateDuel(opponentId: string, trackSlug: string) {
    if (!opponentId) {
      setCreateError("Selecione um amigo ou dev para desafiar.");
      return;
    }
    setCreating(true);
    setCreateError(null);
    setCreateSuccess(null);
    try {
      const res = await fetch("/api/duels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opponentId, trackSlug }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        duel?: { id: string };
      };
      if (!res.ok || !data.duel) {
        setCreateError(data.error || "Não foi possível criar o desafio X1.");
        return;
      }
      const rival = opponents.find((o) => o.id === opponentId);
      setCreateSuccess(
        `Convite de X1 enviado para ${rival?.name || (rival ? `@${rival.username}` : "seu amigo")}! Assim que ele aceitar o X1, a partida libera para os dois jogarem.`
      );
      router.refresh();
    } catch {
      setCreateError("Erro de conexão ao criar X1.");
    } finally {
      setCreating(false);
    }
  }

  async function handleAccept(duelId: string) {
    setBusyDuelId(duelId);
    setCreateError(null);
    try {
      const res = await fetch(`/api/duels/${duelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ACCEPT" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setCreateError(data.error || "Não foi possível aceitar este X1.");
        return;
      }
      router.refresh();
      await openArena(duelId);
    } finally {
      setBusyDuelId(null);
    }
  }

  async function handleDecline(duelId: string) {
    setBusyDuelId(duelId);
    try {
      const res = await fetch(`/api/duels/${duelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DECLINE" }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyDuelId(null);
    }
  }

  async function handleCancelInvite(duelId: string) {
    setBusyDuelId(duelId);
    try {
      const res = await fetch(`/api/duels/${duelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CANCEL" }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyDuelId(null);
    }
  }

  async function handleSubmitRound(finalAnswers: number[]) {
    if (!playingDuelId || submitting) return;
    setSubmitting(true);
    const totalTime = Math.max(1000, elapsedMs);
    try {
      const res = await fetch(`/api/duels/${playingDuelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT",
          answers: finalAnswers,
          timeMs: totalTime,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        score?: number;
        total?: number;
        timeMs?: number;
        status?: string;
        winnerId?: string | null;
        xpAwarded?: number;
        breakdown?: Array<{ title?: string; correct: boolean; explanation: string }>;
      };
      if (!res.ok) {
        setArenaError(data.error || "Erro ao enviar resultado.");
        return;
      }
      setSubmitResult({
        score: data.score ?? 0,
        total: data.total ?? questions.length,
        timeMs: data.timeMs ?? totalTime,
        status: data.status ?? "PENDING",
        winnerId: data.winnerId ?? null,
        xpAwarded: data.xpAwarded ?? 0,
        breakdown: data.breakdown ?? [],
      });
      router.refresh();
    } catch {
      setArenaError("Falha de conexão ao enviar sua rodada.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSelectOption(optIdx: number) {
    if (submitting) return;
    const nextAnswers = [...answers];
    nextAnswers[stepIdx] = optIdx;
    setAnswers(nextAnswers);

    if (stepIdx + 1 < questions.length) {
      setStepIdx((prev) => prev + 1);
    } else {
      void handleSubmitRound(nextAnswers);
    }
  }

  // Separa os duelos por estado claro:
  // 1) Convites recebidos que VOCÊ precisa aceitar ou recusar
  const incomingInvites = duels.filter(
    (d) => d.status === "PENDING" && d.opponent.id === currentUserId
  );

  // 2) Partidas já aceitas (ACTIVE) onde é a sua vez de jogar
  const myTurnDuels = duels.filter((d) => {
    if (d.status !== "ACTIVE") return false;
    const amChallenger = d.challenger.id === currentUserId;
    return amChallenger ? !d.challengerDone : !d.opponentDone;
  });

  // 3) Aguardando resposta (convites enviados por você ainda PENDING OU partidas ACTIVE onde você já jogou)
  const waitingDuels = duels.filter((d) => {
    if (d.status === "PENDING" && d.challenger.id === currentUserId) return true;
    if (d.status === "ACTIVE") {
      const amChallenger = d.challenger.id === currentUserId;
      return amChallenger ? d.challengerDone && !d.opponentDone : d.opponentDone && !d.challengerDone;
    }
    return false;
  });

  const finishedDuels = duels.filter(
    (d) => d.status === "COMPLETED" || d.status === "DECLINED"
  );

  const wins = finishedDuels.filter(
    (d) => d.status === "COMPLETED" && d.winnerId === currentUserId
  ).length;
  const losses = finishedDuels.filter(
    (d) => d.status === "COMPLETED" && d.winnerId && d.winnerId !== currentUserId
  ).length;

  return (
    <div className="space-y-7">
      {/* Lançador de Novo Desafio X1 */}
      <section className="rounded-xl border border-line-active bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-ember/40 bg-ember/10 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ember">
              <Swords className="h-3.5 w-3.5" />
              <span>Duelo 1v1 • 5 Questões Cronometradas</span>
            </div>
            <h2 className="text-xl font-bold text-ink">Desafiar um Amigo no X1</h2>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
              Envie o convite para um amigo. Assim que ele <strong className="text-ink">aceitar o X1</strong>,
              os dois respondem as <strong className="text-ink">mesmas 5 questões cronometradas</strong>:{" "}
              <strong className="text-ochre">quem fizer mais pontos em menos tempo ganha</strong>{" "}
              <span className="font-mono font-bold text-sage">+50 XP</span> e{" "}
              <span className="font-mono font-bold text-ochre">+30 DevCoins</span> (sem gastar vidas)!
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="rounded-lg border border-sage/35 bg-sage/10 px-3 py-2 text-center">
              <p className="text-[10px] uppercase text-ink-subtle">Vitórias</p>
              <p className="text-base font-bold text-sage">{wins}</p>
            </div>
            <div className="rounded-lg border border-ember/35 bg-ember/10 px-3 py-2 text-center">
              <p className="text-[10px] uppercase text-ink-subtle">Derrotas</p>
              <p className="text-base font-bold text-ember">{losses}</p>
            </div>
          </div>
        </div>

        {opponents.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-line bg-canvas p-4 text-xs text-ink-muted">
            Ainda não há outros devs cadastrados para desafiar. Convide amigos pelo{" "}
            <Link href="/leaderboard" className="text-ember underline">
              Ranking
            </Link>{" "}
            ou pelo Discord!
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Adversário
              </label>
              <select
                value={selectedOpponentId}
                onChange={(e) => setSelectedOpponentId(e.target.value)}
                className="h-10 w-full rounded-lg border border-line-active bg-canvas px-3 text-xs text-ink outline-none focus:border-ember"
              >
                {opponents.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name || o.username} (@{o.username})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Tema das 5 Questões
              </label>
              <select
                value={selectedTrackSlug}
                onChange={(e) => setSelectedTrackSlug(e.target.value)}
                className="h-10 w-full rounded-lg border border-line-active bg-canvas px-3 text-xs text-ink outline-none focus:border-ember"
              >
                {TRACK_OPTIONS.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end sm:col-span-3">
              <button
                type="button"
                disabled={creating || !selectedOpponentId}
                onClick={() => handleCreateDuel(selectedOpponentId, selectedTrackSlug)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Swords className="h-4 w-4" />
                )}
                <span>Enviar Convite X1</span>
              </button>
            </div>
          </div>
        )}

        {createSuccess && (
          <p className="mt-3 rounded-lg border border-sage/40 bg-sage/10 px-3.5 py-2 text-xs font-medium text-sage">
            {createSuccess}
          </p>
        )}

        {createError && (
          <p className="mt-3 text-xs font-medium text-ember">{createError}</p>
        )}
      </section>

      {/* Convites Recebidos — Desafiado precisa Aceitar ou Recusar */}
      {incomingInvites.length > 0 && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ochre">
            <Swords className="h-4 w-4" />
            <span>Convites de X1 para Você ({incomingInvites.length})</span>
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {incomingInvites.map((d) => {
              const rival = d.challenger;
              return (
                <div
                  key={d.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-ochre/50 bg-[#1B1711] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/u/${rival.username}`}
                      className="group flex min-w-0 items-center gap-2.5"
                    >
                      <UserAvatar
                        name={rival.name}
                        username={rival.username}
                        avatarUrl={rival.avatarUrl}
                        avatarColor={rival.avatarColor}
                        avatarIcon={rival.avatarIcon}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink group-hover:text-ochre">
                          {rival.name || rival.username} te desafiou!
                        </p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          @{rival.username} • {TRACK_LABELS[d.trackSlug] ?? "Misto"} • 5 questões
                        </p>
                      </div>
                    </Link>
                    <span className="shrink-0 rounded border border-ochre/40 bg-ochre/10 px-2 py-0.5 font-mono text-[11px] font-bold text-ochre">
                      +{d.xpStake} XP
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={busyDuelId === d.id}
                      onClick={() => handleDecline(d.id)}
                      className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-ember/40 hover:text-ember disabled:opacity-50"
                    >
                      {busyDuelId === d.id ? "..." : "Recusar"}
                    </button>
                    <button
                      type="button"
                      disabled={busyDuelId === d.id}
                      onClick={() => handleAccept(d.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-1.5 text-xs font-bold text-[#100F0E] hover:brightness-110 disabled:opacity-50"
                    >
                      {busyDuelId === d.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Aceitar X1 e Jogar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Partidas Aceitas — Sua Vez de Jogar */}
      {myTurnDuels.length > 0 && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ember">
            <Swords className="h-4 w-4" />
            <span>X1 Aceito — Sua Vez de Jogar ({myTurnDuels.length})</span>
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {myTurnDuels.map((d) => {
              const amChallenger = d.challenger.id === currentUserId;
              const rival = amChallenger ? d.opponent : d.challenger;
              return (
                <div
                  key={d.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-ember/45 bg-[#1B1413] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/u/${rival.username}`}
                      className="group flex min-w-0 items-center gap-2.5"
                    >
                      <UserAvatar
                        name={rival.name}
                        username={rival.username}
                        avatarUrl={rival.avatarUrl}
                        avatarColor={rival.avatarColor}
                        avatarIcon={rival.avatarIcon}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink group-hover:text-ember">
                          vs {rival.name || rival.username}
                        </p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          @{rival.username} • {TRACK_LABELS[d.trackSlug] ?? "Misto"}
                        </p>
                      </div>
                    </Link>
                    <span className="shrink-0 rounded border border-ochre/40 bg-ochre/10 px-2 py-0.5 font-mono text-[11px] font-bold text-ochre">
                      +{d.xpStake} XP
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openArena(d.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-4 py-1.5 text-xs font-bold text-[#100F0E] hover:bg-ember-hover"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Jogar Minha Rodada</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Aguardando Adversário (Convite pendente OU você já jogou) */}
      {waitingDuels.length > 0 && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">
            <Clock className="h-4 w-4 text-ochre" />
            <span>Aguardando Adversário ({waitingDuels.length})</span>
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {waitingDuels.map((d) => {
              const amChallenger = d.challenger.id === currentUserId;
              const rival = amChallenger ? d.opponent : d.challenger;
              const myScore = amChallenger ? d.challengerScore : d.opponentScore;
              const myTime = amChallenger ? d.challengerTimeMs : d.opponentTimeMs;
              const isWaitingAccept = d.status === "PENDING";
              return (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      name={rival.name}
                      username={rival.username}
                      avatarUrl={rival.avatarUrl}
                      avatarColor={rival.avatarColor}
                      avatarIcon={rival.avatarIcon}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        vs {rival.name || rival.username}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        {isWaitingAccept
                          ? `Convite enviado • ${TRACK_LABELS[d.trackSlug] ?? "Misto"}`
                          : `Seu placar: ${myScore}/5 (${formatSeconds(myTime)}) • ${TRACK_LABELS[d.trackSlug] ?? "Misto"}`}
                      </p>
                    </div>
                  </div>
                  {isWaitingAccept && amChallenger ? (
                    <button
                      type="button"
                      disabled={busyDuelId === d.id}
                      onClick={() => handleCancelInvite(d.id)}
                      className="shrink-0 rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-[10px] font-semibold text-ink-muted transition hover:border-ember/50 hover:text-ember disabled:opacity-50"
                    >
                      {busyDuelId === d.id ? "..." : "Cancelar"}
                    </button>
                  ) : (
                    <span className="shrink-0 rounded border border-ochre/35 bg-ochre/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-ochre">
                      Aguardando jogada...
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Histórico de X1 */}
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
          <Trophy className="h-4 w-4 text-sage" />
          <span>Histórico de X1 ({finishedDuels.length})</span>
        </h3>

        {finishedDuels.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center text-xs text-ink-muted">
            Nenhum duelo concluído ainda. Mande seu primeiro X1 acima para estrear o placar!
          </div>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {finishedDuels.map((d) => {
              const amChallenger = d.challenger.id === currentUserId;
              const rival = amChallenger ? d.opponent : d.challenger;
              const myScore = amChallenger ? d.challengerScore : d.opponentScore;
              const myTime = amChallenger ? d.challengerTimeMs : d.opponentTimeMs;
              const rivalScore = amChallenger ? d.opponentScore : d.challengerScore;
              const rivalTime = amChallenger ? d.opponentTimeMs : d.challengerTimeMs;

              const isDeclined = d.status === "DECLINED";
              const iWon = !isDeclined && d.winnerId === currentUserId;
              const isDraw = !isDeclined && d.winnerId === null;

              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`rounded-md border px-2 py-1 font-mono text-[10px] font-bold uppercase ${
                        isDeclined
                          ? "border-line bg-canvas text-ink-subtle"
                          : iWon
                            ? "border-sage/40 bg-sage/15 text-sage"
                            : isDraw
                              ? "border-ochre/40 bg-ochre/15 text-ochre"
                              : "border-ember/40 bg-ember/15 text-ember"
                      }`}
                    >
                      {isDeclined ? "Recusado" : iWon ? "Vitória" : isDraw ? "Empate" : "Derrota"}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        Você{" "}
                        {!isDeclined && (
                          <span className="font-mono text-sage">
                            {myScore}/5 ({formatSeconds(myTime)})
                          </span>
                        )}{" "}
                        vs{" "}
                        <Link
                          href={`/u/${rival.username}`}
                          className="hover:text-ember"
                        >
                          {rival.name || `@${rival.username}`}
                        </Link>{" "}
                        {!isDeclined && (
                          <span className="font-mono text-ink-muted">
                            {rivalScore}/5 ({formatSeconds(rivalTime)})
                          </span>
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-ink-subtle">
                        Tema: {TRACK_LABELS[d.trackSlug] ?? "Misto"}
                        {!isDeclined && !isDraw && myScore === rivalScore && (
                          <span className="ml-2 rounded bg-ochre/15 px-1.5 py-0.5 text-[10px] font-semibold text-ochre">
                            Decidido no tempo!
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={creating}
                    onClick={() => handleCreateDuel(rival.id, d.trackSlug)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line-active bg-elevated px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ember hover:text-ember"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Revanche</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Interativo da Arena X1 (5 Questões Cronometradas) */}
      {playingDuelId &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget && !submitting) {
                setPlayingDuelId(null);
              }
            }}
          >
            <div className="relative my-auto max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line-active bg-surface p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPlayingDuelId(null)}
              aria-label="Fechar Arena X1"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 pr-8">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-ember" />
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Arena X1 {arenaMeta ? `vs ${arenaMeta.opponentName}` : ""}
                  </h2>
                  <p className="font-mono text-[11px] text-ink-subtle">
                    {arenaMeta ? TRACK_LABELS[arenaMeta.trackSlug] ?? "Misto" : "Carregando..."} •
                    Sem desconto de vidas
                  </p>
                </div>
              </div>

              {!submitResult && questions.length > 0 && (
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded-md border border-line bg-canvas px-2.5 py-1 text-ink">
                    {stepIdx + 1}/{questions.length}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-ochre/35 bg-ochre/10 px-2.5 py-1 font-bold text-ochre">
                    <Clock className="h-3.5 w-3.5" />
                    {formatSeconds(elapsedMs)}
                  </span>
                </div>
              )}
            </div>

            {loadingArena ? (
              <div className="flex flex-col items-center gap-2 py-12 text-xs text-ink-muted">
                <Loader2 className="h-6 w-6 animate-spin text-ember" />
                <span>Preparando as 5 questões do X1...</span>
              </div>
            ) : arenaError ? (
              <div className="space-y-4">
                <p className="rounded-lg border border-ember/40 bg-ember/10 p-4 text-xs text-ember">
                  {arenaError}
                </p>
                <button
                  type="button"
                  onClick={() => setPlayingDuelId(null)}
                  className="rounded-lg bg-elevated px-4 py-2 text-xs font-semibold text-ink"
                >
                  Fechar
                </button>
              </div>
            ) : submitResult ? (
              <div className="space-y-5">
                <div className="rounded-xl border border-line-active bg-canvas p-5 text-center space-y-2">
                  {submitResult.status === "COMPLETED" ? (
                    submitResult.winnerId === currentUserId ? (
                      <>
                        <Crown className="mx-auto h-10 w-10 text-ochre" />
                        <h3 className="text-xl font-extrabold text-sage">VITÓRIA NO X1!</h3>
                        <p className="font-mono text-xs text-sage">
                          <Zap className="mr-1 inline h-3.5 w-3.5" />+{submitResult.xpAwarded} XP
                          adicionados!
                        </p>
                      </>
                    ) : submitResult.winnerId === null ? (
                      <>
                        <Trophy className="mx-auto h-10 w-10 text-ochre" />
                        <h3 className="text-xl font-extrabold text-ochre">EMPATE EXATO!</h3>
                        <p className="font-mono text-xs text-ochre">
                          +{submitResult.xpAwarded} XP para cada jogador!
                        </p>
                      </>
                    ) : (
                      <>
                        <Swords className="mx-auto h-10 w-10 text-ember" />
                        <h3 className="text-xl font-extrabold text-ember">
                          NÃO FOI DESSA VEZ!
                        </h3>
                        <p className="font-mono text-xs text-ink-muted">
                          Você ganhou +{submitResult.xpAwarded} XP pela participação — peça uma
                          revanche!
                        </p>
                      </>
                    )
                  ) : (
                    <>
                      <CheckCircle2 className="mx-auto h-10 w-10 text-sage" />
                      <h3 className="text-lg font-bold text-ink">Rodada Enviada!</h3>
                      <p className="text-xs text-ink-muted">
                        Assim que seu adversário responder as mesmas 5 questões, o vencedor leva +
                        {arenaMeta?.xpStake ?? 50} XP!
                      </p>
                    </>
                  )}
                  <p className="font-mono text-sm font-bold text-ink">
                    Seu placar: {submitResult.score}/{submitResult.total} em{" "}
                    {formatSeconds(submitResult.timeMs)}
                  </p>
                </div>

                <div className="space-y-2">
                  {submitResult.breakdown.map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                        item.correct
                          ? "border-sage/35 bg-[#141916]"
                          : "border-ember/35 bg-[#1B1413]"
                      }`}
                    >
                      {item.correct ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                      )}
                      <div>
                        <p className="font-semibold text-ink">
                          {idx + 1}. {item.title || "Questão"}
                        </p>
                        <p className="mt-0.5 text-ink-muted">{item.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPlayingDuelId(null)}
                    className="rounded-lg bg-ember px-5 py-2 text-xs font-bold text-[#100F0E] hover:bg-ember-hover"
                  >
                    Voltar para Arena X1
                  </button>
                </div>
              </div>
            ) : questions[stepIdx] ? (
              <div className="space-y-4">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-ember transition-all"
                    style={{ width: `${((stepIdx + 1) / questions.length) * 100}%` }}
                  />
                </div>

                <p className="font-mono text-[11px] text-ink-subtle">
                  {questions[stepIdx].trackTitle} • {questions[stepIdx].lessonTitle}
                </p>

                <p className="text-sm font-semibold leading-relaxed text-ink">
                  {questions[stepIdx].challenge.prompt}
                </p>

                {questions[stepIdx].challenge.codeTemplate && (
                  <CodeBlock
                    code={questions[stepIdx].challenge.codeTemplate}
                    language={questions[stepIdx].challenge.language || "javascript"}
                    showLineNumbers={false}
                  />
                )}

                <div className="space-y-2">
                  {getShuffledOptionOrder(
                    questions[stepIdx].challenge.options.length,
                    arenaShuffleSeed + stepIdx * 7919
                  ).map((originalIdx, displayIdx) => {
                    const opt = questions[stepIdx].challenge.options[originalIdx];
                    return (
                      <button
                        key={`${originalIdx}-${displayIdx}`}
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSelectOption(originalIdx)}
                        className="flex w-full items-start gap-3 rounded-lg border border-line bg-canvas p-3 text-left text-xs text-ink-muted transition hover:border-ember hover:bg-elevated hover:text-ink disabled:opacity-50"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-elevated font-mono text-[11px] font-bold text-ink">
                          {OPTION_LETTERS[displayIdx] ?? displayIdx + 1}
                        </span>
                        <span className="pt-0.5 leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitting && (
                  <div className="flex items-center justify-center gap-2 text-xs text-ember">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Calculando pontuação do X1...</span>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
