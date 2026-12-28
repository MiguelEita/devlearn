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
  Code2,
  Coins,
  Flame,
  Heart,
  HelpCircle,
  Lightbulb,
  Loader2,
  Lock,
  Terminal,
  XCircle,
  Zap,
} from "lucide-react";
import {
  getShuffledOptionOrder,
  type PublicLessonActivity,
  type PublicLessonContent,
} from "@/lib/lesson-content";
import { handleCodeEditorKeyDown } from "@/lib/code-editor-utils";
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
  initialShuffleSeed: number;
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

type StoredAnswer = {
  selectedIndex?: number;
  codeAnswer?: string;
};

export function LessonInteractive({
  lesson,
  content,
  initialShuffleSeed,
  initialUser,
  nextLesson,
}: LessonInteractiveProps) {
  const router = useRouter();
  const activities: PublicLessonActivity[] =
    content.activities && content.activities.length > 0
      ? content.activities
      : [{ id: "act-1", ...content.challenge }];

  const totalActivities = activities.length;
  const [activityIdx, setActivityIdx] = useState(0);
  const [attemptCounter, setAttemptCounter] = useState(0);
  const currentActivity = activities[activityIdx] ?? activities[0];

  // Ordem aleatória das alternativas A/B/C/D por atividade e re-embaralhada a cada nova tentativa!
  const shuffledOptionOrder =
    currentActivity.type === "code-input"
      ? []
      : getShuffledOptionOrder(
          currentActivity.options.length,
          initialShuffleSeed + activityIdx * 7919 + attemptCounter * 104729
        );

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [codeAnswer, setCodeAnswer] = useState<string>(
    currentActivity.type === "code-input" ? currentActivity.starterCode ?? "" : ""
  );
  const [showHint, setShowHint] = useState(false);

  const [verifiedAnswers, setVerifiedAnswers] = useState<Record<number, StoredAnswer>>({});
  const [stepSolved, setStepSolved] = useState(false);
  const [lessonJustFinished, setLessonJustFinished] = useState(false);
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
    coinsEarned?: number;
    alreadyCompleted?: boolean;
    sampleSolution?: string;
    isFinal?: boolean;
  } | null>(null);

  // Sincroniza estado local quando o servidor entrega props atualizados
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
  const isLastStep = activityIdx === totalActivities - 1;
  const completedStepsCount = Object.keys(verifiedAnswers).length;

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

  function goToActivity(nextIndex: number) {
    const target = activities[nextIndex];
    if (!target) return;
    const saved = verifiedAnswers[nextIndex];
    setActivityIdx(nextIndex);
    setSelectedIndex(saved?.selectedIndex ?? null);
    setCodeAnswer(
      saved?.codeAnswer ??
        (target.type === "code-input" ? target.starterCode ?? "" : "")
    );
    setShowHint(false);
    setStepSolved(Boolean(saved));
    setFeedback(null);
  }

  const canSubmit =
    !submitting &&
    !isBlocked &&
    !stepSolved &&
    (currentActivity.type === "code-input"
      ? codeAnswer.trim().length > 0
      : selectedIndex !== null);

  async function handleSubmitAnswer() {
    if (!canSubmit) return;

    setSubmitting(true);
    setFeedback(null);

    const currentPayloadAnswer: StoredAnswer =
      currentActivity.type === "code-input"
        ? { codeAnswer }
        : { selectedIndex: selectedIndex! };

    // Verifica se com esta resposta todas as atividades terão sido concluídas
    const nextVerified: Record<number, StoredAnswer> = {
      ...verifiedAnswers,
      [activityIdx]: currentPayloadAnswer,
    };
    const allReadyToFinalize =
      isLastStep &&
      activities.every((_, idx) => Boolean(nextVerified[idx]));

    try {
      const requestBody = allReadyToFinalize
        ? {
            lessonId: lesson.id,
            mode: "finalize",
            answers: activities.map((_, idx) => nextVerified[idx]),
          }
        : {
            lessonId: lesson.id,
            mode: "check-step",
            activityIndex: activityIdx,
            ...currentPayloadAnswer,
          };

      const res = await fetch("/api/lessons/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = (await res.json().catch(() => ({}))) as {
        correct?: boolean;
        lessonCompleted?: boolean;
        alreadyCompleted?: boolean;
        xpEarned?: number;
        coinsEarned?: number;
        explanation?: string;
        sampleSolution?: string;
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
        setMaxLives(data.user.maxLives);
      }

      if (data.nextLifeAt !== undefined) {
        setNextLifeAt(data.nextLifeAt);
      }

      if (res.status === 403 && data.error === "NO_LIVES") {
        setFeedback({
          type: "error",
          message:
            data.message ||
            "Você está sem vidas! Pratique uma revisão rápida para ganhar +1 vida.",
        });
        return;
      }

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Não foi possível validar sua resposta.",
        });
        return;
      }

      if (data.correct) {
        setVerifiedAnswers(nextVerified);
        setStepSolved(true);

        if (data.lessonCompleted) {
          setCompleted(true);
          setLessonJustFinished(true);
          setFeedback({
            type: "success",
            message: data.explanation || "Todas as atividades concluídas com sucesso!",
            xpEarned: data.xpEarned ?? 0,
            coinsEarned: data.coinsEarned ?? 0,
            alreadyCompleted: data.alreadyCompleted,
            sampleSolution: data.sampleSolution,
            isFinal: true,
          });
          router.refresh();
        } else {
          setFeedback({
            type: "success",
            message:
              data.explanation ||
              "Correto! Avance para a próxima atividade desta lição.",
            sampleSolution: data.sampleSolution,
            isFinal: false,
          });
        }
      } else {
        // Re-embaralha as alternativas e limpa a seleção para que a próxima tentativa mude as letras!
        if (currentActivity.type !== "code-input") {
          setSelectedIndex(null);
          setAttemptCounter((c) => c + 1);
        }
        setFeedback({
          type: "error",
          message:
            data.explanation ||
            "Resposta incorreta (-1 vida). As alternativas foram embaralhadas — revise a teoria e tente novamente!",
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Erro de conexão ao verificar resposta. Tente novamente.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const diffMeta =
    lesson.difficulty === "EASY"
      ? { label: "Fácil", className: "border-sage/35 bg-sage/10 text-sage" }
      : lesson.difficulty === "MEDIUM"
        ? { label: "Médio", className: "border-ochre/35 bg-ochre/10 text-ochre" }
        : { label: "Difícil", className: "border-ember/40 bg-ember/10 text-ember" };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Navegação superior e status do aluno */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#trilhas"
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar às Trilhas</span>
        </Link>

        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-ochre">
            <Flame className="h-3.5 w-3.5" />
            <span className="font-semibold">{streak}</span>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-sage">
            <Zap className="h-3.5 w-3.5" />
            <span className="font-semibold">{xp} XP</span>
          </div>
          <div
            className={`flex items-center gap-1 rounded-md border px-2.5 py-1 ${
              isBlocked
                ? "border-ember/60 bg-ember/15 text-ember"
                : "border-line bg-surface text-ember"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isBlocked ? "" : "fill-ember/25"}`} />
            <span className="font-semibold">
              {lives}/{maxLives}
            </span>
          </div>
        </div>
      </div>

      {/* Cabeçalho da Lição */}
      <header className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-ink-subtle">{lesson.trackTitle}</span>
          <span className="text-ink-subtle">/</span>
          <span className="font-mono text-ink-muted">{lesson.moduleTitle}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {lesson.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${diffMeta.className}`}
            >
              {diffMeta.label}
            </span>
            <span className="rounded-md border border-sage/35 bg-sage/10 px-2.5 py-1 font-mono text-xs font-semibold text-sage">
              +{lesson.xpReward} XP
            </span>
            <span className="rounded-md border border-line-active bg-elevated px-2.5 py-1 font-mono text-xs font-medium text-ink-muted">
              {totalActivities} atividades
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 rounded-md border border-sage/40 bg-sage/15 px-2.5 py-1 font-mono text-xs font-semibold text-sage">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Concluída
              </span>
            )}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{content.theory.summary}</p>
      </header>

      {/* Conteúdo Teórico */}
      <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <BookOpen className="h-4 w-4 text-ember" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            Conceitos da Lição
          </h2>
        </div>

        <div className="space-y-6">
          {content.theory.sections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-base font-semibold text-ink">{section.heading}</h3>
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
          <div className="mt-6 rounded-xl border border-ochre/30 bg-[#1B1813] p-4">
            <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ochre">
              <Lightbulb className="h-4 w-4" />
              <span>Pontos-Chave</span>
            </div>
            <ul className="space-y-1.5 text-sm text-ink-muted">
              {content.theory.keyTakeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ochre" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Bloco de Atividades Sequenciais (5 atividades incluindo Código Aberto) */}
      <section className="space-y-5 rounded-xl border border-line-active bg-surface p-6">
        {/* Cabeçalho + Barra de Progresso das Atividades */}
        <div className="space-y-3 border-b border-line pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {currentActivity.type === "code-input" ? (
                <Code2 className="h-4 w-4 text-ember" />
              ) : (
                <Terminal className="h-4 w-4 text-sage" />
              )}
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Atividade {activityIdx + 1} de {totalActivities}
              </h2>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  currentActivity.type === "code-input"
                    ? "border-ember/40 bg-ember/15 text-ember"
                    : "border-sage/35 bg-sage/10 text-sage"
                }`}
              >
                {currentActivity.type === "code-input"
                  ? "Escreva o Código"
                  : "Múltipla Escolha"}
              </span>
            </div>

            <span className="font-mono text-xs text-ink-subtle">
              {completedStepsCount}/{totalActivities} concluídas
            </span>
          </div>

          {/* Stepper Pills */}
          {totalActivities > 1 && (
            <div className="grid grid-cols-5 gap-1.5">
              {activities.map((act, idx) => {
                const isDone = Boolean(verifiedAnswers[idx]);
                const isCurrent = idx === activityIdx;
                const canClick = isDone || idx <= completedStepsCount;
                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={!canClick}
                    onClick={() => goToActivity(idx)}
                    className={`flex items-center justify-center gap-1 rounded-md border py-1.5 font-mono text-[11px] font-semibold transition ${
                      isCurrent
                        ? "border-ember bg-ember/15 text-ember"
                        : isDone
                          ? "border-sage/40 bg-sage/10 text-sage hover:bg-sage/20"
                          : "border-line bg-canvas text-ink-subtle opacity-60"
                    }`}
                    title={
                      act.type === "code-input"
                        ? `Atividade ${idx + 1}: Escreva o Código`
                        : `Atividade ${idx + 1}: Múltipla Escolha`
                    }
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : act.type === "code-input" ? (
                      <Code2 className="h-3 w-3" />
                    ) : null}
                    <span>{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Alerta de bloqueio quando lives === 0 */}
        {isBlocked && (
          <div className="flex flex-col gap-3 rounded-xl border border-ember/45 bg-[#1D1211] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  Suas vidas acabaram (0/{maxLives})!
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Próxima vida automática em{" "}
                  <strong className="font-mono text-ink">
                    {formatRemaining(nextLifeAt, nowMs)}
                  </strong>
                  , ou pratique uma revisão rápida agora para ganhar +1 vida imediatamente.
                </p>
              </div>
            </div>
            <PracticeLifeModal
              lives={lives}
              maxLives={maxLives}
              variant="button"
              buttonLabel="Praticar para +1 Vida"
              onLifeEarned={(newLives) => {
                setLives(newLives);
                setFeedback(null);
              }}
            />
          </div>
        )}

        {/* Enunciado da Atividade */}
        <p className="text-base font-medium text-ink">{currentActivity.prompt}</p>

        {/* Corpo da Atividade: Código Aberto OU Múltipla Escolha */}
        {currentActivity.type === "code-input" ? (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-line-active bg-[#121110]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-4 py-2">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <Code2 className="h-3.5 w-3.5 text-ember" />
                  <span className="uppercase">
                    {currentActivity.language || "código"}
                  </span>
                  <span className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] text-ink-subtle">
                    Tab indenta
                  </span>
                </div>

                {currentActivity.hint && (
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-ochre transition hover:border-ochre/50"
                  >
                    <HelpCircle className="h-3 w-3" />
                    <span>{showHint ? "Ocultar dica" : "Ver dica"}</span>
                  </button>
                )}
              </div>

              <textarea
                rows={4}
                spellCheck={false}
                disabled={isBlocked || submitting || stepSolved}
                value={codeAnswer}
                onChange={(e) => setCodeAnswer(e.target.value)}
                onKeyDown={(e) =>
                  handleCodeEditorKeyDown(
                    e,
                    codeAnswer,
                    setCodeAnswer,
                    currentActivity.language === "python" ? 4 : 2
                  )
                }
                placeholder={
                  currentActivity.placeholder || "Digite sua resposta em código aqui..."
                }
                className="w-full resize-y bg-[#121110] p-4 font-mono text-sm leading-relaxed text-[#E5E3DE] placeholder:text-ink-subtle/60 outline-none disabled:opacity-65"
              />
            </div>

            {showHint && currentActivity.hint && (
              <div className="rounded-lg border border-ochre/35 bg-ochre/10 px-3.5 py-2.5 font-mono text-xs text-ochre">
                Dica: {currentActivity.hint}
              </div>
            )}
          </div>
        ) : (
          <>
            {currentActivity.codeTemplate && (
              <CodeBlock
                code={currentActivity.codeTemplate}
                language={currentActivity.language ?? "javascript"}
              />
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {shuffledOptionOrder.map((originalIdx, displayIdx) => {
                const option = currentActivity.options[originalIdx];
                const isSelected = selectedIndex === originalIdx;
                const isSuccessSelected =
                  isSelected && feedback?.type === "success";
                const isErrorSelected = isSelected && feedback?.type === "error";

                let optionClasses =
                  "border-line bg-canvas text-ink-muted hover:border-line-active hover:bg-elevated hover:text-ink";
                if (isSuccessSelected) {
                  optionClasses = "border-sage bg-sage/12 text-ink";
                } else if (isErrorSelected) {
                  optionClasses = "border-ember bg-ember/12 text-ink";
                } else if (isSelected) {
                  optionClasses = "border-ember bg-elevated text-ink";
                }

                return (
                  <button
                    key={`${originalIdx}-${displayIdx}`}
                    type="button"
                    disabled={isBlocked || submitting || stepSolved}
                    onClick={() => {
                      setSelectedIndex(originalIdx);
                      if (feedback?.type === "error") setFeedback(null);
                    }}
                    className={`group flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${optionClasses}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                        isSuccessSelected
                          ? "border-sage bg-sage text-[#100F0E]"
                          : isErrorSelected
                            ? "border-ember bg-ember text-[#100F0E]"
                            : isSelected
                              ? "border-ember bg-ember/20 text-ember"
                              : "border-line bg-surface text-ink-subtle group-hover:text-ink"
                      }`}
                    >
                      {OPTION_LETTERS[displayIdx] ?? displayIdx + 1}
                    </span>
                    <span className="font-mono text-xs leading-relaxed sm:text-sm">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Feedback da Verificação */}
        {feedback && (
          <div
            className={`rounded-xl border p-4 ${
              feedback.type === "success"
                ? "border-sage/45 bg-[#131B16] text-ink"
                : "border-ember/45 bg-[#1D1211] text-ink"
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
              )}
              <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold">
                  {feedback.type === "success"
                    ? feedback.isFinal
                      ? feedback.xpEarned && feedback.xpEarned > 0
                        ? `Lição concluída! Você ganhou +${feedback.xpEarned} XP e +${feedback.coinsEarned ?? 15} DevCoins!`
                        : "Lição revisada com 100% de acerto!"
                      : `Atividade ${activityIdx + 1}/${totalActivities} correta!`
                    : "Ainda não foi dessa vez (-1 vida)"}
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {feedback.message}
                </p>
                {feedback.sampleSolution && (
                  <div className="rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-sage">
                    <span className="text-[10px] uppercase text-ink-subtle">
                      Exemplo de solução:{" "}
                    </span>
                    <code>{feedback.sampleSolution}</code>
                  </div>
                )}
                {feedback.isFinal && feedback.xpEarned && feedback.xpEarned > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
                    <span className="inline-flex items-center gap-1 rounded border border-sage/35 bg-sage/10 px-2 py-0.5 font-bold text-sage">
                      <Zap className="h-3 w-3" />+{feedback.xpEarned} XP
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-ochre/35 bg-ochre/10 px-2 py-0.5 font-bold text-ochre">
                      <Coins className="h-3 w-3" />+{feedback.coinsEarned ?? 15} DevCoins
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Rodapé de Ações */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-ink-subtle">
            <AlertTriangle className="h-3.5 w-3.5 text-ochre" />
            <span>Errar uma atividade desconta 1 vida.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!stepSolved ? (
              <button
                type="button"
                disabled={!canSubmit}
                onClick={handleSubmitAnswer}
                className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verificando...</span>
                  </>
                ) : (
                  <span>
                    {isLastStep
                      ? `Finalizar Lição (${activityIdx + 1}/${totalActivities})`
                      : `Verificar Atividade (${activityIdx + 1}/${totalActivities})`}
                  </span>
                )}
              </button>
            ) : !lessonJustFinished && !isLastStep ? (
              <button
                type="button"
                onClick={() => goToActivity(activityIdx + 1)}
                className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
              >
                <span>Próxima Atividade ({activityIdx + 2}/{totalActivities})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : nextLesson ? (
              <Link
                href={`/lesson/${nextLesson.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
              >
                <span>Próxima Lição: {nextLesson.title}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/#trilhas"
                className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
              >
                <span>Concluir e Voltar às Trilhas</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
