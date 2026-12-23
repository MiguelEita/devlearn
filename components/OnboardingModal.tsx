"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Flame, Loader2, Sparkles, X } from "lucide-react";

interface OnboardingTrackOption {
  id: string;
  title: string;
  slug: string;
}

const GOALS = [
  { xp: 30, title: "Casual", desc: "10 min/dia • 30 XP" },
  { xp: 75, title: "Focado", desc: "20 min/dia • 75 XP" },
  { xp: 150, title: "Hardcore", desc: "40+ min/dia • 150 XP" },
];

export function OnboardingModal({
  shouldOpen,
  tracks,
}: {
  shouldOpen: boolean;
  tracks: OnboardingTrackOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(shouldOpen);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(tracks[0]?.id ?? "");
  const [selectedGoal, setSelectedGoal] = useState<number>(75);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  async function handleFinish(skip = false) {
    if (saving) return;
    setSaving(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dailyXpGoal: selectedGoal,
          activeTrackId: skip ? undefined : selectedTrackId,
          skip,
        }),
      });
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="relative my-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-active bg-surface p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => handleFinish(true)}
          aria-label="Pular boas-vindas"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ember/40 bg-ember/15 text-ember">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 id="onboarding-title" className="text-lg font-bold text-ink">
              Bem-vindo ao DevLearn!
            </h2>
            <p className="text-xs text-ink-muted">
              Em 15 segundos configuramos sua primeira trilha e sua meta diária de XP.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Passo 1: Trilha inicial */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Compass className="h-3.5 w-3.5 text-sage" />
              1. Por qual trilha você quer começar?
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {tracks.slice(0, 6).map((t) => {
                const active = selectedTrackId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTrackId(t.id)}
                    className={`rounded-lg border p-3 text-left text-xs font-semibold transition ${
                      active
                        ? "border-ember bg-ember/15 text-ink"
                        : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                    }`}
                  >
                    {t.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Passo 2: Meta diária */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Flame className="h-3.5 w-3.5 text-ochre" />
              2. Qual é o seu ritmo diário?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {GOALS.map((g) => {
                const active = selectedGoal === g.xp;
                return (
                  <button
                    key={g.xp}
                    type="button"
                    onClick={() => setSelectedGoal(g.xp)}
                    className={`rounded-lg border p-3 text-left transition ${
                      active
                        ? "border-ochre bg-ochre/15 text-ink"
                        : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                    }`}
                  >
                    <p className="text-xs font-bold">{g.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-subtle">{g.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish(true)}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Pular por agora
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5" />
              )}
              <span>Começar Jornada</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
