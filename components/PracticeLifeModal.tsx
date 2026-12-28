"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Heart,
  Loader2,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";
import {
  getShuffledOptionOrder,
  type PublicLessonChallenge,
} from "@/lib/lesson-content";
import { CodeBlock } from "@/components/CodeBlock";

interface PracticeLifeModalProps {
  lives: number;
  maxLives: number;
  variant?: "navbar" | "button";
  buttonLabel?: string;
  onLifeEarned?: (newLives: number) => void;
}

interface PracticeQuestionPayload {
  full?: boolean;
  message?: string;
  isReviewFromCompleted?: boolean;
  lessonId?: string;
  challengeToken?: string;
  lessonTitle?: string;
  trackTitle?: string;
  challenge?: PublicLessonChallenge;
  user?: {
    lives: number;
    maxLives: number;
  };
  error?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function PracticeLifeModal({
  lives,
  maxLives,
  variant = "button",
  buttonLabel = "Revisar para ganhar +1 vida",
  onLifeEarned,
}: PracticeLifeModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [question, setQuestion] = useState<PracticeQuestionPayload | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [result, setResult] = useState<{
    correct: boolean;
    lifeEarned: boolean;
    explanation: string;
    lives: number;
    maxLives: number;
  } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [earnedLivesSnapshot, setEarnedLivesSnapshot] = useState<number | null>(null);

  const isLowLives = lives === 0;
  const canPractice = lives < maxLives;

  const handleClose = useCallback(() => {
    setOpen(false);
    if (earnedLivesSnapshot !== null) {
      const next = earnedLivesSnapshot;
      setEarnedLivesSnapshot(null);
      onLifeEarned?.(next);
      router.refresh();
    }
  }, [earnedLivesSnapshot, onLifeEarned, router]);

  // Fecha o modal caso a rota seja ocultada pelo <Activity> do Next.js 16
  useLayoutEffect(() => {
    return () => {
      setOpen(false);
    };
  }, []);

  // Fecha ao pressionar Escape e evita que a página de fundo role por trás do modal
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  const loadQuestion = useCallback(async () => {
    setLoadingQuestion(true);
    setLoadError(null);
    setSubmitError(null);
    setResult(null);
    setSelectedIndex(null);
    setShuffleSeed(Math.floor(Math.random() * 1_000_000) + 1);
    try {
      const res = await fetch("/api/lives/practice", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as PracticeQuestionPayload;
      if (!res.ok) {
        setLoadError(data.error || "Não foi possível carregar uma questão de revisão.");
        return;
      }
      setQuestion(data);
    } catch {
      setLoadError("Erro de conexão ao carregar revisão.");
    } finally {
      setLoadingQuestion(false);
    }
  }, []);

  function handleOpen() {
    if (!canPractice) return;
    setOpen(true);
    void loadQuestion();
  }

  async function handleSubmit() {
    if (
      selectedIndex === null ||
      !question?.lessonId ||
      !question?.challengeToken ||
      submitting
    ) {
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/lives/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: question.lessonId,
          challengeToken: question.challengeToken,
          selectedIndex,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        correct?: boolean;
        lifeEarned?: boolean;
        explanation?: string;
        error?: string;
        user?: { lives: number; maxLives: number };
      };

      if (!res.ok) {
        setSubmitError(data.error || "Erro ao validar resposta.");
        return;
      }

      const nextLives = data.user?.lives ?? lives;
      const nextMax = data.user?.maxLives ?? maxLives;

      setResult({
        correct: Boolean(data.correct),
        lifeEarned: Boolean(data.lifeEarned),
        explanation: data.explanation || "",
        lives: nextLives,
        maxLives: nextMax,
      });

      if (data.correct) {
        setEarnedLivesSnapshot(nextLives);
      }
    } catch {
      setSubmitError("Falha de conexão ao validar revisão.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {variant === "navbar" ? (
        <button
          type="button"
          onClick={handleOpen}
          disabled={!canPractice}
          title={
            canPractice
              ? "Clique para revisar uma lição e recuperar +1 vida!"
              : `Suas vidas estão cheias (${maxLives}/${maxLives})`
          }
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition ${
            isLowLives
              ? "border-ember bg-ember/20 text-ember hover:bg-ember/30"
              : canPractice
                ? "border-ember/40 bg-surface text-ember hover:border-ember hover:bg-elevated"
                : "cursor-default border-line bg-surface text-ember"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isLowLives ? "" : "fill-ember/25"}`} />
          <span>
            {lives}/{maxLives}
          </span>
          {canPractice && (
            <span className="ml-0.5 rounded bg-ember/20 px-1 text-[10px] font-bold text-ember">
              +1
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          disabled={!canPractice}
          className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Heart className="h-3.5 w-3.5 fill-[#100F0E]" />
          <span>{buttonLabel}</span>
        </button>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-life-title"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <div className="relative my-auto flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line-active bg-surface shadow-2xl">
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ember/40 bg-ember/15 text-ember">
                    <Heart className="h-5 w-5 fill-ember/30" />
                  </div>
                  <div>
                    <h2 id="practice-life-title" className="text-base font-bold text-ink">
                      Revisão Prática — Ganhe +1 Vida
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Acerte 1 questão de revisão para recuperar uma vida na hora (errar aqui não
                      desconta vidas).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Fechar revisão"
                  className="shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">

            {loadingQuestion ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-xs text-ink-muted">
                <Loader2 className="h-6 w-6 animate-spin text-ember" />
                <span>Separando uma questão de revisão para você...</span>
              </div>
            ) : loadError ? (
              <div className="space-y-4">
                <p className="rounded-lg border border-ember/40 bg-ember/10 p-3.5 text-xs text-ember">
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={loadQuestion}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3.5 py-2 text-xs font-semibold text-ink hover:bg-hover"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Tentar novamente</span>
                </button>
              </div>
            ) : question?.full ? (
              <div className="space-y-4 py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-sage" />
                <p className="text-sm font-bold text-ink">
                  Suas vidas já estão completas ({maxLives}/{maxLives})!
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover"
                >
                  Voltar ao jogo
                </button>
              </div>
            ) : question?.challenge ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <BookOpen className="h-3.5 w-3.5 text-sage" />
                    {question.trackTitle} • {question.lessonTitle}
                  </span>
                  <span className="font-mono text-[11px] text-ink-subtle">
                    {question.isReviewFromCompleted ? "Revisão" : "Aquecimento"}
                  </span>
                </div>

                <p className="text-sm font-semibold leading-relaxed text-ink">
                  {question.challenge.prompt}
                </p>

                {question.challenge.codeTemplate && (
                  <CodeBlock
                    code={question.challenge.codeTemplate}
                    language={question.challenge.language || "javascript"}
                    showLineNumbers={false}
                  />
                )}

                <div className="space-y-2">
                  {getShuffledOptionOrder(
                    question.challenge.options.length,
                    shuffleSeed
                  ).map((originalIdx, displayIdx) => {
                    const opt = question.challenge!.options[originalIdx];
                    const isSelected = selectedIndex === originalIdx;
                    const isWin = result?.correct && isSelected;
                    const isMiss = result && !result.correct && isSelected;

                    return (
                      <button
                        key={`${originalIdx}-${displayIdx}`}
                        type="button"
                        disabled={submitting || Boolean(result?.correct)}
                        onClick={() => {
                          setSelectedIndex(originalIdx);
                          if (result && !result.correct) setResult(null);
                          if (submitError) setSubmitError(null);
                        }}
                        className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs transition ${
                          isWin
                            ? "border-sage bg-sage/10 text-ink"
                            : isMiss
                              ? "border-ember bg-ember/10 text-ink"
                              : isSelected
                                ? "border-ink bg-elevated text-ink"
                                : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                            isWin
                              ? "bg-sage text-[#100F0E]"
                              : isMiss
                                ? "bg-ember text-[#100F0E]"
                                : isSelected
                                  ? "bg-ink text-[#100F0E]"
                                  : "bg-elevated text-ink-subtle"
                          }`}
                        >
                          {OPTION_LETTERS[displayIdx] ?? displayIdx + 1}
                        </span>
                        <span className="pt-0.5 leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitError && (
                  <p className="rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ember">
                    {submitError}
                  </p>
                )}

                {result && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs ${
                      result.correct
                        ? "border-sage/40 bg-sage/10 text-ink"
                        : "border-ember/40 bg-ember/10 text-ink"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {result.correct ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                      )}
                      <div className="space-y-1">
                        <p className="font-bold">
                          {result.correct
                            ? result.lifeEarned
                              ? `+1 vida recuperada! (${result.lives}/${result.maxLives})`
                              : `Resposta correta! Vidas completas (${result.lives}/${result.maxLives})`
                            : "Quase lá — tente outra questão!"}
                        </p>
                        <p className="text-ink-muted">{result.explanation}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  {result?.correct ? (
                    <>
                      {result.lives < result.maxLives && (
                        <button
                          type="button"
                          disabled={loadingQuestion || submitting}
                          onClick={loadQuestion}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3.5 py-2 text-xs font-semibold text-ink hover:bg-hover disabled:opacity-50"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Revisar mais (+1 vida)</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg bg-sage px-4 py-2 text-xs font-semibold text-[#100F0E] hover:brightness-110"
                      >
                        Voltar ao jogo
                      </button>
                    </>
                  ) : result && !result.correct ? (
                    <button
                      type="button"
                      disabled={loadingQuestion || submitting}
                      onClick={loadQuestion}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Tentar outra pergunta</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={loadQuestion}
                        disabled={loadingQuestion || submitting}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink-muted hover:bg-elevated hover:text-ink disabled:opacity-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Trocar pergunta</span>
                      </button>
                      <button
                        type="button"
                        disabled={selectedIndex === null || submitting || loadingQuestion}
                        onClick={handleSubmit}
                        className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-45"
                      >
                        {submitting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Heart className="h-3.5 w-3.5 fill-[#100F0E]" />
                        )}
                        <span>Responder e Ganhar +1 Vida</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : null}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
