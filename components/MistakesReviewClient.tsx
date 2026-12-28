"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Coins,
  Eye,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import {
  getShuffledOptionOrder,
  type PublicLessonChallenge,
} from "@/lib/lesson-content";
import { CodeBlock } from "@/components/CodeBlock";

export interface MistakeReviewItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  trackTitle: string;
  wrongCount: number;
  summary: string;
  challenge: PublicLessonChallenge;
}

const LETTERS = ["A", "B", "C", "D"];

export function MistakesReviewClient({
  initialMistakes,
}: {
  initialMistakes: MistakeReviewItem[];
}) {
  const router = useRouter();
  const [queue, setQueue] = useState<MistakeReviewItem[]>(initialMistakes);
  const [attemptCounter, setAttemptCounter] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    correct: boolean;
    explanation: string;
    xpEarned: number;
    coinsEarned: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const active = queue[0] ?? null;

  async function handleSubmit() {
    if (!active || selectedIndex === null || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/mistakes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: active.lessonId,
          selectedIndex,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        correct?: boolean;
        explanation?: string;
        xpEarned?: number;
        coinsEarned?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Erro ao validar resposta.");
        return;
      }
      setResult({
        correct: Boolean(data.correct),
        explanation: data.explanation || "",
        xpEarned: data.xpEarned ?? 0,
        coinsEarned: data.coinsEarned ?? 0,
      });
      if (data.correct) {
        router.refresh();
      } else {
        setSelectedIndex(null);
        setAttemptCounter((c) => c + 1);
      }
    } catch {
      setError("Erro de conexão ao validar revisão.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleNextMistake() {
    setQueue((prev) => prev.slice(1));
    setSelectedIndex(null);
    setShowSummary(false);
    setResult(null);
    setError(null);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-ember" />
            <h1 className="text-xl font-bold tracking-tight text-ink">
              Caderno de Erros — Revisão Inteligente
            </h1>
          </div>
          <p className="text-xs text-ink-muted">
            Treine exatamente as questões que você errou antes — sem perder vidas e ganhando{" "}
            <strong className="text-sage">+10 XP</strong> e{" "}
            <strong className="text-ochre">+10 DevCoins</strong> por erro dominado.
          </p>
        </div>

        <span className="rounded-lg border border-line-active bg-canvas px-3 py-1.5 font-mono text-xs font-bold text-ink">
          {queue.length} {queue.length === 1 ? "pendente" : "pendentes"}
        </span>
      </div>

      {!active ? (
        <div className="rounded-xl border border-sage/35 bg-[#131915] p-10 text-center">
          <Sparkles className="mx-auto mb-3 h-9 w-9 text-sage" />
          <h2 className="text-lg font-bold text-ink">Caderno de Erros Zerado!</h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-muted">
            Você não tem nenhuma pendência no momento. Sempre que errar uma questão nas trilhas,
            ela aparece automaticamente aqui para você revisar com calma.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-[#100F0E] hover:bg-ember-hover"
            >
              <span>Voltar às Trilhas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/office"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-elevated"
            >
              <span>Ir pro Escritório 2D</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5 rounded-xl border border-line-active bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div className="flex items-center gap-2 text-xs">
              <BookOpen className="h-4 w-4 text-sage" />
              <span className="font-semibold text-ink">
                {active.trackTitle} • {active.lessonTitle}
              </span>
            </div>
            <span className="rounded border border-ember/35 bg-ember/10 px-2 py-0.5 font-mono text-[10px] font-bold text-ember">
              Errou {active.wrongCount}x
            </span>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ochre hover:underline"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{showSummary ? "Ocultar resumo teórico" : "Ver dica / resumo da lição"}</span>
            </button>
            {showSummary && (
              <div className="mt-2 rounded-lg border border-ochre/30 bg-ochre/[0.06] p-3.5 text-xs leading-relaxed text-ink-muted">
                {active.summary}
              </div>
            )}
          </div>

          <p className="text-sm font-semibold leading-relaxed text-ink">
            {active.challenge.prompt}
          </p>

          {active.challenge.codeTemplate && (
            <CodeBlock
              code={active.challenge.codeTemplate}
              language={active.challenge.language || "javascript"}
              showLineNumbers={false}
            />
          )}

          <div className="space-y-2">
            {getShuffledOptionOrder(
              active.challenge.options.length,
              active.lessonId.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) +
                active.wrongCount * 997 +
                attemptCounter * 104729
            ).map((originalIdx, displayIdx) => {
              const opt = active.challenge.options[originalIdx];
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
                  }}
                  className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-xs transition ${
                    isWin
                      ? "border-sage bg-sage/15 text-ink"
                      : isMiss
                        ? "border-ember bg-ember/15 text-ink"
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
                    {LETTERS[displayIdx] ?? displayIdx + 1}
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

          {result && (
            <div
              className={`rounded-lg border p-4 text-xs ${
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
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">
                      {result.correct ? "Erro dominado!" : "Quase lá — tente novamente!"}
                    </p>
                    {result.xpEarned > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-sage/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sage">
                        <Zap className="h-2.5 w-2.5" />+{result.xpEarned} XP
                      </span>
                    )}
                    {result.coinsEarned > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-ochre/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                        <Coins className="h-2.5 w-2.5" />+{result.coinsEarned} coins
                      </span>
                    )}
                  </div>
                  <p className="leading-relaxed text-ink-muted">{result.explanation}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            {result?.correct ? (
              <button
                type="button"
                onClick={handleNextMistake}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-xs font-bold text-[#100F0E] hover:brightness-110"
              >
                <span>{queue.length > 1 ? "Próxima Revisão" : "Concluir Sessão"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={selectedIndex === null || submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-45"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Confirmar Resposta</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
