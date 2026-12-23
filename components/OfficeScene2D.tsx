"use client";

import { useEffect, useState } from "react";
import { Check, Code2, RotateCcw, Terminal, Zap } from "lucide-react";
import type { OfficeTicket } from "@/lib/office-tickets";
import {
  PixelNpcSprite,
  PixelOfficeProps,
  PixelPlayerDesk,
} from "@/components/PixelSprites";

interface OfficeScene2DProps {
  ticket: OfficeTicket;
  playerName: string;
  playerColorHex: string;
  deskItems?: string[];
  missionState: "idle" | "working" | "success" | "failed";
  customSpeech?: string | null;
  lastXpEarned?: number | null;
  onAcceptMission: () => void;
  onReplayWalk: () => void;
}

function TypewriterSpeech({ text }: { text: string }) {
  const [typedChars, setTypedChars] = useState(0);

  useEffect(() => {
    const typeInterval = setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= text.length) {
          clearInterval(typeInterval);
          return prev;
        }
        return prev + 2;
      });
    }, 18);

    return () => clearInterval(typeInterval);
  }, [text]);

  return (
    <p className="min-h-[44px] font-mono text-xs leading-relaxed text-ink">
      &ldquo;{text.slice(0, typedChars)}&rdquo;
      {typedChars < text.length && (
        <span className="ml-0.5 inline-block h-3 w-1.5 bg-ember align-middle animate-pixel-blink" />
      )}
    </p>
  );
}

const DIFFICULTY_LABELS: Record<OfficeTicket["difficulty"], { label: string; style: string }> = {
  JUNIOR: {
    label: "Júnior",
    style: "border-sage/40 bg-sage/15 text-sage",
  },
  PLENO: {
    label: "Pleno",
    style: "border-ochre/40 bg-ochre/15 text-ochre",
  },
  SENIOR: {
    label: "Sênior",
    style: "border-ember/45 bg-ember/15 text-ember",
  },
};

export function OfficeScene2D({
  ticket,
  playerName,
  playerColorHex,
  deskItems = [],
  missionState,
  customSpeech,
  lastXpEarned,
  onAcceptMission,
  onReplayWalk,
}: OfficeScene2DProps) {
  const [phase, setPhase] = useState<"walking" | "arrived">("walking");
  const [stepFrame, setStepFrame] = useState<0 | 1>(0);
  const [walkStarted, setWalkStarted] = useState(false);

  const activeSpeech =
    customSpeech ||
    (missionState === "success"
      ? ticket.npc.successSpeech
      : missionState === "failed"
        ? ticket.npc.failSpeech
        : ticket.npc.speech);

  // Caminhada do NPC da porta até a mesa do player (protegida contra re-execução do <Activity> quando já chegou)
  useEffect(() => {
    if (phase === "arrived") return;

    const startTimer = setTimeout(() => {
      setWalkStarted(true);
    }, 60);

    const stepInterval = setInterval(() => {
      setStepFrame((prev) => (prev === 0 ? 1 : 0));
    }, 170);

    const arriveTimer = setTimeout(() => {
      setPhase("arrived");
      setStepFrame(0);
      clearInterval(stepInterval);
    }, 1550);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(arriveTimer);
      clearInterval(stepInterval);
    };
  }, [phase]);

  const diff = DIFFICULTY_LABELS[ticket.difficulty];

  return (
    <div className="overflow-hidden rounded-xl border border-line-active bg-[#131211]">
      {/* Barra de título estilo jogo / estúdio */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-sage animate-pulse" />
          <span className="font-mono text-xs font-bold tracking-wide text-ink">
            DEVLEARN STUDIO — SALA DE ENGENHARIA (2D)
          </span>
          <span className="hidden rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
            {phase === "walking"
              ? `${ticket.npc.name} está vindo até sua mesa...`
              : `Chamado #${ticket.code} na mesa`}
          </span>
        </div>

        <button
          type="button"
          onClick={onReplayWalk}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Chamar novamente</span>
        </button>
      </div>

      {/* Palco 2D Pixel Art */}
      <div className="relative h-[300px] w-full overflow-hidden select-none sm:h-[280px]">
        {/* Parede do escritório */}
        <div
          className="absolute inset-x-0 top-0 h-[62%] border-b-2 border-[#2C2926]"
          style={{
            background:
              "repeating-linear-gradient(90deg, #171615 0px, #171615 38px, #191817 38px, #191817 40px)",
          }}
        >
          {/* Porta de entrada do escritório (Esquerda) */}
          <div className="absolute bottom-0 left-3 h-28 w-14 border-x-2 border-t-2 border-[#3A3530] bg-[#1E1A17] sm:left-6">
            <div className="mx-auto mt-2 h-8 w-8 border border-[#3A3530] bg-[#121110]" />
            <div className="absolute right-2 top-14 h-2 w-2 bg-ochre" />
            <span className="absolute -top-5 left-0 font-mono text-[9px] uppercase tracking-wider text-ink-subtle">
              ENTRADA
            </span>
          </div>

          {/* Quadro Sprint / Kanban Pixelizado no fundo */}
          <div className="absolute left-[26%] top-6 hidden h-20 w-36 border-2 border-[#3A3530] bg-[#1E1D1B] p-2 sm:block">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-[8px] font-bold text-ink-muted">SPRINT BOARD</span>
              <span className="h-1.5 w-1.5 bg-ember" />
            </div>
            <div className="grid grid-cols-3 gap-1">
              <div className="space-y-1">
                <div className="h-2 bg-ember/70" />
                <div className="h-2 bg-ochre/60" />
              </div>
              <div className="space-y-1">
                <div className="h-2 bg-cobalt/70" />
              </div>
              <div className="space-y-1">
                <div className="h-2 bg-sage/80" />
                <div className="h-2 bg-sage/60" />
                <div className="h-2 bg-sage/40" />
              </div>
            </div>
          </div>

          {/* Janela noturna com estrelas pixeladas */}
          <div className="absolute right-[26%] top-5 hidden h-20 w-28 border-2 border-[#3A3530] bg-[#0E131B] md:block">
            <div className="absolute left-4 top-3 h-1 w-1 bg-[#EDECE9]" />
            <div className="absolute left-14 top-6 h-1 w-1 bg-ochre animate-pixel-blink" />
            <div className="absolute right-5 top-4 h-2 w-2 bg-[#E5D3A1]" />
            <div className="absolute inset-x-0 bottom-0 h-5 bg-[#161B24]" />
            <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#3A3530]" />
            <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#3A3530]" />
          </div>

          {/* Rack de servidor + planta no canto direito */}
          <div className="absolute bottom-0 right-4 flex items-end gap-2">
            <PixelOfficeProps />
          </div>
        </div>

        {/* Piso Pixelizado do Escritório */}
        <div
          className="absolute inset-x-0 bottom-0 h-[38%]"
          style={{
            backgroundColor: "#141312",
            backgroundImage:
              "linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Mesa + Personagem do Player (Lado Direito) */}
        <div className="absolute bottom-4 right-5 z-10 flex flex-col items-center sm:right-12">
          {/* Animação de +XP flutuando ao concluir deploy */}
          {missionState === "success" && lastXpEarned !== null && lastXpEarned !== undefined && (
            <div className="animate-xp-float pointer-events-none absolute -top-8 z-30 rounded border border-sage bg-[#131D17] px-2.5 py-1 font-mono text-xs font-extrabold text-sage shadow-lg">
              {lastXpEarned > 0 ? `+${lastXpEarned} XP!` : "DEPLOY OK!"}
            </div>
          )}

          <span className="mb-0.5 rounded border border-line-active bg-canvas/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
            {playerName} (Você)
          </span>
          <PixelPlayerDesk shirtColor={playerColorHex} size={108} deskItems={deskItems} />
        </div>

        {/* Personagem 2D Pixelizado do Chefe/Cliente andando até a Mesa */}
        <div
          className={`absolute bottom-6 z-20 flex flex-col items-center transition-[left] duration-[1500ms] ease-linear ${
            walkStarted ? "left-[28%] sm:left-[50%] md:left-[52%]" : "left-[6%]"
          }`}
        >
          {/* Emote pixelizado acima da cabeça quando chega */}
          {phase === "arrived" && (
            <div
              className={`animate-bubble-pop mb-1 flex h-6 w-6 items-center justify-center rounded border-2 font-mono text-xs font-extrabold shadow ${
                missionState === "success"
                  ? "border-sage bg-[#142019] text-sage"
                  : missionState === "failed"
                    ? "border-ember bg-[#221311] text-ember"
                    : "border-ochre bg-[#211B11] text-ochre"
              }`}
            >
              {missionState === "success" ? "✓" : "!"}
            </div>
          )}

          <div className={phase === "walking" ? "animate-pixel-bob" : ""}>
            <PixelNpcSprite npcId={ticket.npc.id} stepFrame={stepFrame} facing="right" size={68} />
          </div>

          <span className="mt-0.5 rounded border border-line bg-canvas/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
            {ticket.npc.name}
          </span>
        </div>

        {/* Balão de Fala Retro RPG (em desktop flutua no palco; em mobile aparece abaixo sem cobrir sprites) */}
        {phase === "arrived" && (
          <div className="animate-bubble-pop hidden sm:block sm:absolute sm:left-6 sm:top-4 sm:z-30 sm:w-[min(92%,460px)] rounded-xl border-2 border-line-active bg-[#171615]/95 p-4 shadow-2xl">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-ink">
                  {ticket.npc.name}
                </span>
                <span className="font-mono text-[10px] text-ink-subtle">
                  • {ticket.npc.role}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${diff.style}`}>
                  {ticket.priority} • {diff.label}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded border border-ochre/35 bg-ochre/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                  <Zap className="h-2.5 w-2.5" />+{ticket.xpReward} XP
                </span>
              </div>
            </div>

            <TypewriterSpeech key={activeSpeech} text={activeSpeech} />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-subtle">
                <Terminal className="h-3 w-3 text-ember" />
                #{ticket.code} — {ticket.title}
              </span>

              {missionState === "success" ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-sage">
                  <Check className="h-3.5 w-3.5" />
                  Em produção!
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onAcceptMission}
                  className="inline-flex items-center gap-1.5 rounded-md bg-ember px-3 py-1.5 font-mono text-[11px] font-bold text-[#100F0E] transition hover:bg-ember-hover"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Abrir Código</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Versão mobile do balão de fala (fora do palco para nunca sobrepor os personagens) */}
      {phase === "arrived" && (
        <div className="animate-bubble-pop border-t border-line bg-[#171615] p-4 sm:hidden">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold text-ink">{ticket.npc.name}</span>
              <span className="font-mono text-[10px] text-ink-subtle">• {ticket.npc.role}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${diff.style}`}>
                {ticket.priority} • {diff.label}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded border border-ochre/35 bg-ochre/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                <Zap className="h-2.5 w-2.5" />+{ticket.xpReward} XP
              </span>
            </div>
          </div>

          <TypewriterSpeech key={`mobile-${activeSpeech}`} text={activeSpeech} />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-subtle">
              <Terminal className="h-3 w-3 text-ember" />
              #{ticket.code} — {ticket.title}
            </span>
            {missionState === "success" ? (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-sage">
                <Check className="h-3.5 w-3.5" />
                Em produção!
              </span>
            ) : (
              <button
                type="button"
                onClick={onAcceptMission}
                className="inline-flex items-center gap-1.5 rounded-md bg-ember px-3 py-1.5 font-mono text-[11px] font-bold text-[#100F0E] transition hover:bg-ember-hover"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Abrir Código</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
