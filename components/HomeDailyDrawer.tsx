"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Bug,
  ChevronDown,
  ChevronUp,
  Coins,
  Flame,
  ShoppingBag,
  Target,
} from "lucide-react";

interface HomeDailyDrawerProps {
  todayXp: number;
  dailyGoal: number;
  coins: number;
  completedQuests: number;
  totalQuests: number;
  bugSolved: boolean;
  children: ReactNode;
}

export function HomeDailyDrawer({
  todayXp,
  dailyGoal,
  coins,
  completedQuests,
  totalQuests,
  bugSolved,
  children,
}: HomeDailyDrawerProps) {
  const [open, setOpen] = useState(false);
  const pct = Math.min(100, Math.round((todayXp / Math.max(1, dailyGoal)) * 100));

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        {/* Resumo compacto em uma linha */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 text-left"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
            <Flame className="h-3.5 w-3.5 text-ochre" />
            <span>
              Meta: {todayXp}/{dailyGoal} XP
            </span>
            <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-elevated sm:inline-block">
              <span
                className={`block h-full rounded-full ${pct >= 100 ? "bg-sage" : "bg-ochre"}`}
                style={{ width: `${pct}%` }}
              />
            </span>
          </span>

          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
            <Target className="h-3.5 w-3.5 text-sage" />
            Missões {completedQuests}/{totalQuests}
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              bugSolved
                ? "border-sage/35 bg-sage/10 text-sage"
                : "border-ember/35 bg-ember/10 text-ember"
            }`}
          >
            <Bug className="h-3 w-3" />
            {bugSolved ? "Bug do Dia ✓" : "Bug do Dia aberto"}
          </span>
        </button>

        {/* Atalho Loja + Botão expandir */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 rounded-lg border border-ochre/35 bg-ochre/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
          >
            <ShoppingBag className="h-3 w-3" />
            <Coins className="h-3 w-3" />
            <span>{coins}</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ember"
          >
            <span>{open ? "Ocultar atividades" : "Atividades do dia"}</span>
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-line bg-canvas/50 p-4 sm:p-5">
          {children}
        </div>
      )}
    </section>
  );
}
