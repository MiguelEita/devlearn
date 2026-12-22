"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Gamepad2, Loader2 } from "lucide-react";

interface TrackOption {
  id: string;
  title: string;
  description: string;
  slug: string;
  lessonsCount: number;
}

export function TrackPickerCard({ tracks }: { tracks: TrackOption[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectTrack(trackId: string) {
    setBusyId(trackId);
    setError(null);
    try {
      const res = await fetch("/api/tracks/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível ativar esta trilha.");
        return;
      }
      router.refresh();
    } catch {
      setError("Erro de conexão ao ativar a trilha.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5 rounded-xl border border-line-active bg-surface p-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-md border border-ember/40 bg-ember/10 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ember">
          <Gamepad2 className="h-3.5 w-3.5" />
          <span>1 Trilha por Vez</span>
        </div>
        <h2 className="text-xl font-bold text-ink">
          Escolha sua trilha ativa para abrir seu Escritório 2D
        </h2>
        <p className="text-sm text-ink-muted">
          Os chamados da sua mesa no Escritório 2D mudam de acordo com a trilha que você está
          estudando (Lógica, Python ou JavaScript). Você pode sair da trilha atual quando quiser
          para trocar — seu progresso e XP continuam salvos!
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-ember/40 bg-ember/10 px-3.5 py-2.5 text-xs text-ember">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {tracks.map((track) => {
          const isBusy = busyId === track.id;
          const badge =
            track.slug === "python-do-zero"
              ? "Python (.py)"
              : track.slug === "logica-de-programacao"
                ? "Algoritmos & Lógica"
                : "JavaScript (.js)";
          return (
            <div
              key={track.id}
              className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-4 transition hover:border-ember/50"
            >
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 rounded border border-line-active bg-elevated px-2 py-0.5 font-mono text-[10px] font-semibold text-ochre">
                  <Compass className="h-3 w-3" />
                  {badge}
                </span>
                <h3 className="text-sm font-bold text-ink">{track.title}</h3>
                <p className="text-xs leading-relaxed text-ink-muted line-clamp-3">
                  {track.description}
                </p>
              </div>

              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => handleSelectTrack(track.id)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-ember px-3.5 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <span>Entrar nesta Trilha</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
