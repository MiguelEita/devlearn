"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  Loader2,
  Lock,
  Terminal,
  XCircle,
  Zap,
} from "lucide-react";
import type { PublicLessonContent } from "@/lib/lesson-content";
import { CodeBlock } from "@/components/CodeBlock";
import { PracticeLifeModal } from "@/components/PracticeLifeModal";

interface LessonInteractiveProps {
  lesson: {
    id: string;
    title: string;
    xpReward: number;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    moduleTitle: string;
    trackTitle: string;
    alreadyCompleted: boolean;
  };
  content: PublicLessonContent;
  initialUser: {
    xp: number;
    streak: number;
    lives: number;
    maxLives: number;
    nextLifeAt: string | null;
  };
  nextLesson: {
    id: string;
    title: string;
  } | null;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

function formatRemaining(targetIso: string | null, nowMs: number | null): string {
  if (!targetIso) return "30:00";
  if (nowMs === null) return "--:--";
  const diffSec = Math.max(0, Math.ceil((new Date(targetIso).getTime() - nowMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function LessonInteractive({
  lesson,
  content,
  initialUser,
  nextLesson,
}: LessonInteractiveProps) {
  const router = useRouter();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [lives, setLives] = useState(initialUser.lives);
  const [maxLives, setMaxLives] = useState(initialUser.maxLives);
  const [xp, setXp] = useState(initialUser.xp);
  const [streak, setStreak] = useState(initialUser.streak);
  const [nextLifeAt, setNextLifeAt] = useState<string | null>(initialUser.nextLifeAt);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const [completed, setCompleted] = useState(lesson.alreadyCompleted);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
    xpEarned?: number;
    alreadyCompleted?: boolean;
  } | null>(null);

  // Sincroniza estado local quando o servidor entrega props atualizados (ex: após recuperar vida pela Navbar)
  const serverSyncKey = `${initialUser.lives}:${initialUser.maxLives}:${initialUser.xp}:${initialUser.streak}:${initialUser.nextLifeAt ?? ""}:${lesson.alreadyCompleted}`;
  const [prevServerSyncKey, setPrevServerSyncKey] = useState(serverSyncKey);
  if (prevServerSyncKey !== serverSyncKey) {
    setPrevServerSyncKey(serverSyncKey);
    setLives(initialUser.lives);
    setMaxLives(initialUser.maxLives);
    setXp(initialUser.xp);
    setStreak(initialUser.streak);
    setNextLifeAt(initialUser.nextLifeAt);
    setCompleted(lesson.alreadyCompleted);
  }

  const isBlocked = lives <= 0;

  useEffect(() => {
    if (!isBlocked || !nextLifeAt) return;
    let refreshed = false;
    const targetMs = new Date(nextLifeAt).getTime();

    const tick = () => {
      const now = Date.now();
      setNowMs(now);
      if (!refreshed && now >= targetMs) {
        refreshed = true;
        router.refresh();
      }
    };

    const initTimer = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [isBlocked, nextLifeAt, router]);

  async function handleSubmitAnswer() {
    if (selectedIndex === null || submitting || isBlocked) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/lessons/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          selectedIndex,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        correct?: boolean;
        alreadyCompleted?: boolean;
        xpEarned?: number;
        explanation?: string;
        message?: string;
        error?: string;
        nextLifeAt?: string | null;
        user?: {
          xp: number;
          streak: number;
          lives: number;
          maxLives: number;
        };
      };

      if (data.user) {
        setXp(data.user.xp);
        setStreak(data.user.streak);
        setLives(data.user.lives);
      }
      if (data.nextLifeAt !== undefined) {
        setNextLifeAt(data.nextLifeAt);
      }

      if (res.status === 403 || data.error === "NO_LIVES") {
        setLives(0);
        setFeedback({
          type: "error",
          message:
            data.message ||
            "Você está sem vidas! Recupere suas vidas para tentar novamente.",
        });
        router.refresh();
        return;
      }

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Ocorreu um erro ao validar sua resposta.",
        });
        return;
      }

      if (data.correct) {
        setCompleted(true);
        setFeedback({
          type: "success",
          message: data.explanation || "Resposta correta! Lição concluída.",
          xpEarned: data.xpEarned ?? 0,
          alreadyCompleted: data.alreadyCompleted,
        });
      } else {
        setFeedback({
          type: "error",
          message:
            data.explanation ||
            "Resposta incorreta! Você perdeu 1 vida. Revise o conteúdo e tente novamente.",
        });
      }

      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Falha de conexão com o servidor.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Lição */}
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para {lesson.trackTitle}</span>
          </Link>
          <p className="font-mono text-xs text-ember">{lesson.moduleTitle}</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{lesson.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs font-semibold text-ochre">
            <Zap className="h-3.5 w-3.5" />+{lesson.xpReward} XP
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs font-semibold text-ink">
            <Flame className="h-3.5 w-3.5 text-ochre" />
            {streak}d
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold ${
              isBlocked
                ? "border-ember/60 bg-ember/15 text-ember"
                : "border-line bg-canvas text-ember"
            }`}
          >
            <Heart className="h-3.5 w-3.5 fill-ember/25" />
            {lives}/{maxLives}
          </span>
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-sage/35 bg-sage/10 px-2.5 py-1.5 text-xs font-semibold text-sage">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Concluída
            </span>
          )}
        </div>
      </div>

      {/* Teoria */}
      <section className="space-y-5 rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-active bg-elevated text-sage">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Conceito &amp; Teoria</h2>
            <p className="text-xs text-ink-muted">
              Leia os fundamentos e exemplos antes de resolver o exercício
            </p>
          </div>
        </div>

        {content.theory.summary && (
          <p className="rounded-lg border border-line bg-canvas p-4 text-sm leading-relaxed text-ink">
            {content.theory.summary}
          </p>
        )}

        <div className="space-y-6">
          {content.theory.sections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-sm font-bold text-ochre">{section.heading}</h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                {section.body}
              </p>
              {section.code && (
                <CodeBlock code={section.code.snippet} language={section.code.language} />
              )}
            </div>
          ))}
        </div>

        {content.theory.keyTakeaways && content.theory.keyTakeaways.length > 0 && (
          <div className="rounded-lg border border-sage/25 bg-[#141916] p-4">
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-sage">
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Resumo Rápido</span>
            </div>
            <ul className="space-y-1.5 text-sm text-ink-muted">
              {content.theory.keyTakeaways.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-sage" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Exercício Prático */}
      <section className="space-y-5 rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-active bg-elevated text-ember">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Desafio Prático</h2>
              <p className="text-xs text-ink-muted">
                Acerto: +{lesson.xpReward} XP (total e semanal) • Erro: -1 vida
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-1 sm:flex">
            {Array.from({ length: maxLives }).map((_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${
                  i < lives ? "fill-ember text-ember" : "text-elevated"
                }`}
              />
            ))}
          </div>
        </div>

        {isBlocked ? (
          <div className="rounded-xl border border-ember/40 bg-[#1B1413] p-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-ember/15 text-ember">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-ink">Você ficou sem vidas</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
              Tentativas bloqueadas até recuperar vidas. Próxima vida automática em{" "}
              <span className="font-mono font-bold text-ember">
                {formatRemaining(nextLifeAt, nowMs)}
              </span>
              .
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <PracticeLifeModal
                lives={lives}
                maxLives={maxLives}
                variant="button"
                buttonLabel="Revisar para ganhar +1 vida"
                onLifeEarned={(newLives) => {
                  setLives(newLives);
                  setFeedback(null);
                }}
              />
              <Link
                href="/"
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-elevated hover:text-ink"
              >
                Voltar às Trilhas
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-base font-semibold text-ink">{content.challenge.prompt}</p>

            {content.challenge.codeTemplate && (
              <CodeBlock
                code={content.challenge.codeTemplate}
                language={content.challenge.language || "javascript"}
                showLineNumbers={false}
              />
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {content.challenge.options.map((option, idx) => {
                const isSelected = selectedIndex === idx;
                const isSuccessHighlight = feedback?.type === "success" && isSelected;
                const isErrorHighlight = feedback?.type === "error" && isSelected;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={submitting || feedback?.type === "success"}
                    onClick={() => {
                      setSelectedIndex(idx);
                      if (feedback?.type === "error") setFeedback(null);
                    }}
                    className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition ${
                      isSuccessHighlight
                        ? "border-sage bg-sage/10 text-ink"
                        : isErrorHighlight
                          ? "border-ember bg-ember/10 text-ink"
                          : isSelected
                            ? "border-ink bg-elevated text-ink"
                            : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                    } disabled:cursor-not-allowed`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-xs font-bold ${
                        isSuccessHighlight
                          ? "bg-sage text-[#100F0E]"
                          : isErrorHighlight
                            ? "bg-ember text-[#100F0E]"
                            : isSelected
                              ? "bg-ink text-[#100F0E]"
                              : "bg-elevated text-ink-subtle"
                      }`}
                    >
                      {OPTION_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed">{option}</span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`rounded-lg border p-4 ${
                  feedback.type === "success"
                    ? "border-sage/40 bg-sage/10 text-ink"
                    : "border-ember/40 bg-ember/10 text-ink"
                }`}
              >
                <div className="flex items-start gap-3">
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-bold">
                      {feedback.type === "success"
                        ? feedback.alreadyCompleted
                          ? "Resposta correta! (Lição revisada)"
                          : `Correto! +${feedback.xpEarned} XP conquistados`
                        : "Resposta incorreta (-1 vida)"}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-muted">{feedback.message}</p>
                    {feedback.type === "success" && (
                      <p className="pt-1 font-mono text-xs text-sage">
                        Total: {xp} XP • Ofensiva: {streak} {streak === 1 ? "dia" : "dias"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {lives === 1 && feedback?.type !== "success" ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-ochre">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Atenção: resta apenas 1 vida.</span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2.5">
                {feedback?.type === "success" ? (
                  <>
                    <Link
                      href="/"
                      className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-elevated hover:text-ink"
                    >
                      Dashboard
                    </Link>
                    {nextLesson && (
                      <Link
                        href={`/lesson/${nextLesson.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover"
                      >
                        <span>Próxima: {nextLesson.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={selectedIndex === null || submitting}
                    onClick={handleSubmitAnswer}
                    className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Validando...</span>
                      </>
                    ) : (
                      <span>Verificar Resposta</span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
