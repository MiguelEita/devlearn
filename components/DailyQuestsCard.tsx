"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Gift, Loader2, Target, Zap } from "lucide-react";
import type { DailyQuestStatus } from "@/lib/daily-quests";

export function DailyQuestsCard({
  initialQuests,
}: {
  initialQuests: DailyQuestStatus[];
}) {
  const router = useRouter();
  const [quests, setQuests] = useState<DailyQuestStatus[]>(initialQuests);
  const propSyncKey = initialQuests
    .map((q) => `${q.id}:${q.progress}:${q.completed}:${q.claimed}`)
    .join("|");
  const [prevSyncKey, setPrevSyncKey] = useState(propSyncKey);
  if (prevSyncKey !== propSyncKey) {
    setPrevSyncKey(propSyncKey);
    setQuests(initialQuests);
  }
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const claimedCount = quests.filter((q) => q.claimed).length;

  async function handleClaim(questId: DailyQuestStatus["id"]) {
    if (claimingId) return;
    setClaimingId(questId);
    setFeedback(null);

    try {
      const res = await fetch("/api/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        claimed?: boolean;
        xpEarned?: number;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Não foi possível resgatar a missão.",
        });
        return;
      }

      setQuests((prev) =>
        prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q))
      );
      setFeedback({
        type: "success",
        message: `+${data.xpEarned ?? 0} XP creditados na sua conta!`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Erro de conexão ao resgatar XP.",
      });
    } finally {
      setClaimingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-ochre/35 bg-ochre/10 text-ochre">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Missões Diárias</h3>
            <p className="text-[11px] text-ink-muted">
              Renovam todo dia à meia-noite (horário de Brasília)
            </p>
          </div>
        </div>
        <span className="rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-muted">
          {claimedCount}/{quests.length} resgatadas
        </span>
      </div>

      {feedback && (
        <div
          className={`mb-3 rounded-lg border px-3 py-2 text-xs font-medium ${
            feedback.type === "success"
              ? "border-sage/40 bg-sage/10 text-sage"
              : "border-ember/40 bg-ember/10 text-ember"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="space-y-2.5">
        {quests.map((quest) => {
          const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
          const isClaiming = claimingId === quest.id;

          return (
            <div
              key={quest.id}
              className={`rounded-lg border p-3.5 transition ${
                quest.claimed
                  ? "border-sage/30 bg-sage/[0.04]"
                  : quest.completed
                    ? "border-ochre/45 bg-ochre/[0.06]"
                    : "border-line bg-canvas"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-ink">{quest.title}</span>
                    <span className="inline-flex items-center gap-1 rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                      <Zap className="h-2.5 w-2.5" />+{quest.xpReward} XP
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{quest.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-elevated">
                      <div
                        className={`h-full rounded-full transition-all ${
                          quest.claimed ? "bg-sage" : "bg-ochre"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-ink-subtle">
                      {quest.progress}/{quest.target}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {quest.claimed ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-sage/35 bg-sage/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-sage">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resgatada
                    </span>
                  ) : quest.completed ? (
                    <button
                      type="button"
                      disabled={claimingId !== null}
                      onClick={() => handleClaim(quest.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ochre px-3 py-1.5 text-xs font-bold text-[#100F0E] transition hover:brightness-110 disabled:opacity-60"
                    >
                      {isClaiming ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Gift className="h-3.5 w-3.5" />
                      )}
                      <span>Resgatar +{quest.xpReward} XP</span>
                    </button>
                  ) : (
                    <Link
                      href={quest.href}
                      className="inline-flex items-center rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-muted transition hover:border-line-active hover:text-ink"
                    >
                      {quest.ctaLabel}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
