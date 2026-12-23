"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bug,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import type { PublicDailyBugChallenge } from "@/lib/daily-challenges";
import { CodeBlock } from "@/components/CodeBlock";
import { UserAvatar } from "@/components/UserAvatar";

interface DailyLeaderboardRow {
  rank: number;
  userId: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  timeMs: number;
  xpEarned: number;
}

interface DailyAttemptData {
  selectedIndex: number;
  correct: boolean;
  timeMs: number;
  xpEarned: number;
  correctIndex: number;
  explanation: string;
}

interface DailyBugPayload {
  dateKey: string;
  xpReward: number;
  challenge: PublicDailyBugChallenge;
  startToken: string | null;
  totalParticipants: number;
  attempt: DailyAttemptData | null;
  leaderboard: DailyLeaderboardRow[];
}

const LETTERS = ["A", "B", "C", "D"];

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

export function DailyBugCard({
  initialSummary,
}: {
  initialSummary: {
    dateKey: string;
    title: string;
    category: string;
    difficulty: "JUNIOR" | "PLENO" | "SENIOR";
    xpReward: number;
    alreadySolved: boolean;
    wasCorrect: boolean;
    totalParticipants: number;
    topThree: DailyLeaderboardRow[];
  };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [payload, setPayload] = useState<DailyBugPayload | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [solvedSummary, setSolvedSummary] = useState({
    alreadySolved: initialSummary.alreadySolved,
    wasCorrect: initialSummary.wasCorrect,
    totalParticipants: initialSummary.totalParticipants,
    topThree: initialSummary.topThree,
  });

  const summarySyncKey = `${initialSummary.dateKey}|${initialSummary.alreadySolved}|${initialSummary.wasCorrect}|${initialSummary.totalParticipants}`;
  const [prevSummaryKey, setPrevSummaryKey] = useState(summarySyncKey);
  if (prevSummaryKey !== summarySyncKey) {
    setPrevSummaryKey(summarySyncKey);
    setSolvedSummary({
      alreadySolved: initialSummary.alreadySolved,
      wasCorrect: initialSummary.wasCorrect,
      totalParticipants: initialSummary.totalParticipants,
      topThree: initialSummary.topThree,
    });
  }

  useLayoutEffect(() => {
    return () => {
      setOpen(false);
    };
  }, []);

  const loadDaily = useCallback(async () => {
    setLoading(true);
    setError(null);
    setPayload(null);
    setSelectedIndex(null);
    setElapsedSec(0);
    try {
      const res = await fetch("/api/daily-challenge", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as DailyBugPayload & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Não foi possível carregar o Bug do Dia.");
        return;
      }
      setPayload(data);
    } catch {
      setError("Erro de conexão ao carregar o Bug do Dia.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Cronômetro visual enquanto o usuário ainda não respondeu
  useEffect(() => {
    if (!open || !payload || payload.attempt) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, payload]);

  function handleOpen() {
    setOpen(true);
    void loadDaily();
  }

  async function handleSubmit() {
    if (selectedIndex === null || !payload?.startToken || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/daily-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedIndex,
          startToken: payload.startToken,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        attempt?: DailyAttemptData;
        leaderboard?: DailyLeaderboardRow[];
        totalParticipants?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Erro ao enviar resposta.");
        return;
      }
      if (data.attempt) {
        const nextLeaderboard = data.leaderboard ?? payload.leaderboard;
        const nextTotal = data.totalParticipants ?? payload.totalParticipants;
        setPayload({
          ...payload,
          startToken: null,
          attempt: data.attempt,
          leaderboard: nextLeaderboard,
          totalParticipants: nextTotal,
        });
        setSolvedSummary({
          alreadySolved: true,
          wasCorrect: data.attempt.correct,
          totalParticipants: nextTotal,
          topThree: nextLeaderboard.slice(0, 3),
        });
        router.refresh();
      }
    } catch {
      setError("Erro de conexão ao validar sua resposta.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-ember/40 bg-ember/15 text-ember">
                <Bug className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-ink">Bug do Dia</h3>
                  <span className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                    +{initialSummary.xpReward} XP
                  </span>
                </div>
                <p className="text-[11px] text-ink-muted">
                  Desafio global único • {initialSummary.category}
                </p>
              </div>
            </div>

            <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
              {solvedSummary.totalParticipants}{" "}
              {solvedSummary.totalParticipants === 1 ? "dev hoje" : "devs hoje"}
            </span>
          </div>

          <div className="rounded-lg border border-line bg-canvas p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink">{initialSummary.title}</p>
              <span className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
                {initialSummary.difficulty}
              </span>
            </div>

            {solvedSummary.topThree.length > 0 ? (
              <div className="mt-3 space-y-1.5 border-t border-line pt-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Mais rápidos de hoje
                </p>
                {solvedSummary.topThree.map((row) => (
                  <div
                    key={row.userId}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-4 font-mono text-[10px] font-bold text-ochre">
                        #{row.rank}
                      </span>
                      <UserAvatar
                        name={row.name}
                        username={row.username}
                        avatarUrl={row.avatarUrl}
                        avatarColor={row.avatarColor}
                        avatarIcon={row.avatarIcon}
                        size="xs"
                      />
                      <Link
                        href={`/u/${row.username}`}
                        className="truncate font-medium text-ink hover:text-ember"
                      >
                        @{row.username}
                      </Link>
                    </div>
                    <span className="font-mono text-[10px] font-semibold text-sage">
                      {formatSeconds(row.timeMs)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-ink-muted">
                Seja o primeiro a encontrar o bug de hoje e assuma o #1 no ranking diário!
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          {solvedSummary.alreadySolved ? (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                solvedSummary.wasCorrect ? "text-sage" : "text-ember"
              }`}
            >
              {solvedSummary.wasCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Bug resolvido hoje!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Tentativa registrada hoje
                </>
              )}
            </span>
          ) : (
            <span className="text-[11px] text-ink-muted">
              1 tentativa oficial por dia
            </span>
          )}

          <button
            type="button"
            onClick={handleOpen}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              solvedSummary.alreadySolved
                ? "border border-line-active bg-elevated text-ink hover:bg-hover"
                : "bg-ember text-[#100F0E] hover:bg-ember-hover"
            }`}
          >
            {solvedSummary.alreadySolved ? (
              <>
                <Trophy className="h-3.5 w-3.5 text-ochre" />
                <span>Ver Resultado &amp; Placar</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-[#100F0E]" />
                <span>Caçar Bug Agora</span>
              </>
            )}
          </button>
        </div>
      </section>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="daily-bug-title"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div className="relative my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line-active bg-surface shadow-2xl">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ember/40 bg-ember/15 text-ember">
                    <Bug className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 id="daily-bug-title" className="text-base font-bold text-ink">
                      Bug do Dia — Desafio Global
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Mesmo bug para toda a comunidade • Quem acerta mais rápido lidera o placar
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {payload && !payload.attempt && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ochre">
                      <Clock className="h-3.5 w-3.5" />
                      {elapsedSec}s
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fechar Bug do Dia"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
                {loading ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-xs text-ink-muted">
                    <Loader2 className="h-6 w-6 animate-spin text-ember" />
                    <span>Carregando o bug de hoje...</span>
                  </div>
                ) : error && !payload ? (
                  <div className="rounded-lg border border-ember/40 bg-ember/10 p-4 text-xs text-ember">
                    {error}
                  </div>
                ) : payload ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs">
                      <span className="font-semibold text-ink">
                        {payload.challenge.title}
                      </span>
                      <span className="font-mono text-[11px] text-ink-subtle">
                        {payload.challenge.category} • +{payload.xpReward} XP
                      </span>
                    </div>

                    <p className="text-sm font-semibold leading-relaxed text-ink">
                      {payload.challenge.prompt}
                    </p>

                    <CodeBlock
                      code={payload.challenge.code}
                      language={payload.challenge.language}
                      showLineNumbers={false}
                    />

                    <div className="space-y-2">
                      {payload.challenge.options.map((opt, idx) => {
                        const attempt = payload.attempt;
                        const isPicked = attempt
                          ? attempt.selectedIndex === idx
                          : selectedIndex === idx;
                        const isCorrectOpt = attempt ? attempt.correctIndex === idx : false;
                        const isWrongPick = attempt
                          ? attempt.selectedIndex === idx && !attempt.correct
                          : false;

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={Boolean(attempt) || submitting}
                            onClick={() => setSelectedIndex(idx)}
                            className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs transition ${
                              isCorrectOpt
                                ? "border-sage bg-sage/15 text-ink"
                                : isWrongPick
                                  ? "border-ember bg-ember/15 text-ink"
                                  : isPicked
                                    ? "border-ink bg-elevated text-ink"
                                    : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                                isCorrectOpt
                                  ? "bg-sage text-[#100F0E]"
                                  : isWrongPick
                                    ? "bg-ember text-[#100F0E]"
                                    : isPicked
                                      ? "bg-ink text-[#100F0E]"
                                      : "bg-elevated text-ink-subtle"
                              }`}
                            >
                              {LETTERS[idx]}
                            </span>
                            <span className="pt-0.5 leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {error && (
                      <p className="rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ember">
                        {error}
                      </p>
                    )}

                    {payload.attempt ? (
                      <div className="space-y-4">
                        <div
                          className={`rounded-lg border p-4 text-xs ${
                            payload.attempt.correct
                              ? "border-sage/40 bg-sage/10 text-ink"
                              : "border-ember/40 bg-ember/10 text-ink"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {payload.attempt.correct ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                            ) : (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                            )}
                            <div className="space-y-1">
                              <p className="font-bold">
                                {payload.attempt.correct
                                  ? `Na mosca! +${payload.attempt.xpEarned} XP em ${formatSeconds(
                                      payload.attempt.timeMs
                                    )}`
                                  : `Quase lá! Sua resposta foi registrada em ${formatSeconds(
                                      payload.attempt.timeMs
                                    )} — amanhã tem bug novo!`}
                              </p>
                              <p className="leading-relaxed text-ink-muted">
                                {payload.attempt.explanation}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Ranking do Dia */}
                        <div className="rounded-lg border border-line bg-canvas p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                              <Trophy className="h-3.5 w-3.5 text-ochre" />
                              Ranking do Bug de Hoje (Top 10)
                            </span>
                            <span className="font-mono text-[10px] text-ink-subtle">
                              {payload.totalParticipants} participantes
                            </span>
                          </div>
                          {payload.leaderboard.length === 0 ? (
                            <p className="text-xs text-ink-muted">
                              Ninguém acertou ainda hoje.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {payload.leaderboard.map((row) => (
                                <div
                                  key={row.userId}
                                  className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2 text-xs"
                                >
                                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <span className="w-5 shrink-0 font-mono text-[11px] font-bold text-ochre">
                                      #{row.rank}
                                    </span>
                                    <UserAvatar
                                      name={row.name}
                                      username={row.username}
                                      avatarUrl={row.avatarUrl}
                                      avatarColor={row.avatarColor}
                                      avatarIcon={row.avatarIcon}
                                      size="xs"
                                    />
                                    <Link
                                      href={`/u/${row.username}`}
                                      onClick={() => setOpen(false)}
                                      className="truncate font-semibold text-ink hover:text-ember"
                                    >
                                      {row.name || `@${row.username}`}
                                    </Link>
                                  </div>
                                  <span className="font-mono text-[11px] font-bold text-sage">
                                    {formatSeconds(row.timeMs)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={selectedIndex === null || submitting}
                          onClick={handleSubmit}
                          className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-45"
                        >
                          {submitting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Zap className="h-3.5 w-3.5 fill-[#100F0E]" />
                          )}
                          <span>Confirmar Resposta (+{payload.xpReward} XP)</span>
                        </button>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
