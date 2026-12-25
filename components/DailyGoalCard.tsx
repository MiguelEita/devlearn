"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Code2,
  Coins,
  Flame,
  Lightbulb,
  RotateCcw,
  ShoppingBag,
  Snowflake,
} from "lucide-react";

const GOAL_OPTIONS = [
  { xp: 30, label: "Casual (30)" },
  { xp: 75, label: "Focado (75)" },
  { xp: 150, label: "Hardcore (150)" },
];

export function DailyGoalCard({
  todayXp,
  initialGoal,
  coins,
  streakFreezes,
  pendingMistakesCount,
}: {
  todayXp: number;
  initialGoal: number;
  coins: number;
  streakFreezes: number;
  pendingMistakesCount: number;
}) {
  const router = useRouter();
  const [goal, setGoal] = useState(initialGoal);
  const [savingGoal, setSavingGoal] = useState(false);

  const pct = Math.min(100, Math.round((todayXp / Math.max(1, goal)) * 100));
  const goalReached = todayXp >= goal;

  async function handleChangeGoal(nextGoal: number) {
    if (savingGoal || nextGoal === goal) return;
    const prev = goal;
    setGoal(nextGoal);
    setSavingGoal(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyXpGoal: nextGoal }),
      });
      if (!res.ok) setGoal(prev);
      else router.refresh();
    } catch {
      setGoal(prev);
    } finally {
      setSavingGoal(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Esquerda: Meta Diária */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {goalReached ? (
                <CheckCircle2 className="h-4 w-4 text-sage" />
              ) : (
                <Flame className="h-4 w-4 text-ochre" />
              )}
              <span className="text-xs font-bold text-ink">
                Meta Diária: {todayXp}/{goal} XP
              </span>
              {goalReached && (
                <span className="rounded bg-sage/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sage">
                  META BATIDA!
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt.xp}
                  type="button"
                  disabled={savingGoal}
                  onClick={() => handleChangeGoal(opt.xp)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                    goal === opt.xp
                      ? "bg-ochre text-[#100F0E]"
                      : "border border-line bg-canvas text-ink-muted hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className={`h-full rounded-full transition-all ${
                goalReached ? "bg-sage" : "bg-ochre"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Direita: Atalhos Rápidos (Loja Dev, Playground, Caderno de Erros) */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ochre/40 bg-ochre/10 px-3 py-2 text-xs font-bold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Loja Dev</span>
            <span className="inline-flex items-center gap-0.5 rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px]">
              <Coins className="h-2.5 w-2.5" />
              {coins}
            </span>
          </Link>

          <Link
            href="/playground"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:border-sage hover:text-sage"
          >
            <Code2 className="h-3.5 w-3.5 text-sage" />
            <span>Playground</span>
          </Link>

          <Link
            href="/suggestions"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:border-ochre hover:text-ochre"
          >
            <Lightbulb className="h-3.5 w-3.5 text-ochre" />
            <span>Sugerir Trilha</span>
          </Link>

          <Link
            href="/review"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:border-ember hover:text-ember"
          >
            <RotateCcw className="h-3.5 w-3.5 text-ember" />
            <span>Erros</span>
            {pendingMistakesCount > 0 && (
              <span className="rounded-full bg-ember px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#100F0E]">
                {pendingMistakesCount}
              </span>
            )}
          </Link>

          {streakFreezes > 0 && (
            <span
              title="Congelamento de Ofensiva ativo"
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-2 font-mono text-[11px] font-semibold text-sky-300"
            >
              <Snowflake className="h-3.5 w-3.5" />
              {streakFreezes}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
