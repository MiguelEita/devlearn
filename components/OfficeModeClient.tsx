"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Code2,
  Eye,
  Heart,
  HelpCircle,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  Rocket,
  RotateCcw,
  Skull,
  Sparkles,
  Terminal,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  getCareerRank,
  getTicketsForTrack,
  runTicketTests,
  type CareerRankInfo,
  type OfficeTicket,
  type OfficeTrackSlug,
  type TicketDifficulty,
  type TicketTestCaseResult,
} from "@/lib/office-tickets";
import {
  pickDefeatMessage,
  pickStrikeWarning,
  type OfficeDefeatMessage,
  type OfficeWarningMessage,
} from "@/lib/office-defeat-messages";
import { OfficeScene2D } from "@/components/OfficeScene2D";
import { TicketLivePreview } from "@/components/TicketLivePreview";
import { PixelNpcSprite } from "@/components/PixelSprites";
import { PracticeLifeModal } from "@/components/PracticeLifeModal";
import { CareerBadge } from "@/components/CareerBadge";
import { handleCodeEditorKeyDown } from "@/lib/code-editor-utils";

interface OfficeModeClientProps {
  activeTrack: {
    id: string;
    title: string;
    slug: string;
    officeSlug: OfficeTrackSlug;
  };
  initialUser: {
    name: string;
    xp: number;
    weeklyXp: number;
    streak: number;
    lives: number;
    maxLives: number;
    avatarColorHex: string;
    deskItems?: string[];
  };
  initialCompletedCodes: string[];
}

const DIFF_META: Record<
  TicketDifficulty,
  { label: string; xp: string; badge: string }
> = {
  JUNIOR: {
    label: "Júnior",
    xp: "+50 XP",
    badge: "border-sage/35 bg-sage/10 text-sage",
  },
  PLENO: {
    label: "Pleno",
    xp: "+100 XP",
    badge: "border-ochre/35 bg-ochre/10 text-ochre",
  },
  SENIOR: {
    label: "Sênior",
    xp: "+180 XP",
    badge: "border-ember/40 bg-ember/10 text-ember",
  },
};

export function OfficeModeClient({
  activeTrack,
  initialUser,
  initialCompletedCodes,
}: OfficeModeClientProps) {
  const router = useRouter();
  const workstationRef = useRef<HTMLDivElement>(null);

  const trackTickets = getTicketsForTrack(activeTrack.officeSlug);
  const trackTicketCodes = new Set(trackTickets.map((t) => t.code));

  const [completedCodes, setCompletedCodes] = useState<Set<string>>(
    () => new Set(initialCompletedCodes)
  );
  const [difficultyFilter, setDifficultyFilter] = useState<"ALL" | TicketDifficulty>("ALL");

  // Seleciona automaticamente o primeiro chamado pendente da trilha ativa
  const firstOpenTicket =
    trackTickets.find((t) => !initialCompletedCodes.includes(t.code)) ??
    trackTickets[0];

  const [activeTicket, setActiveTicket] = useState<OfficeTicket>(firstOpenTicket);
  const [walkTriggerKey, setWalkTriggerKey] = useState(1);

  const [codeByTicket, setCodeByTicket] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const t of trackTickets) {
      initial[t.code] = t.starterCode;
    }
    return initial;
  });

  const [showHint, setShowHint] = useState(false);
  const [missionState, setMissionState] = useState<"idle" | "working" | "success" | "failed">(
    "idle"
  );
  const [customNpcSpeech, setCustomNpcSpeech] = useState<string | null>(null);
  const [lastXpEarned, setLastXpEarned] = useState<number | null>(null);

  const [testOutput, setTestOutput] = useState<{
    allPassed: boolean;
    compileError: string | null;
    results: TicketTestCaseResult[];
  } | null>(null);

  const [deploying, setDeploying] = useState(false);
  const [lives, setLives] = useState(initialUser.lives);

  // Sistema de 5 strikes + tela de derrota ("demissão") sem repetir frases em sequência
  const recentWarningKeysRef = useRef<string[]>([]);
  const recentDefeatIndicesRef = useRef<number[]>([]);
  const [strikeWarning, setStrikeWarning] = useState<OfficeWarningMessage | null>(null);
  const [strikeModal, setStrikeModal] = useState<{
    warning: OfficeWarningMessage;
    livesRemaining: number;
    maxLives: number;
    compileError: string | null;
    failedTests: TicketTestCaseResult[];
  } | null>(null);
  const [defeatModal, setDefeatModal] = useState<OfficeDefeatMessage | null>(null);
  const [promotionModal, setPromotionModal] = useState<CareerRankInfo | null>(null);
  const [editorTall, setEditorTall] = useState(false);
  const [editorFullscreen, setEditorFullscreen] = useState(false);

  useLayoutEffect(() => {
    return () => {
      setDefeatModal(null);
      setStrikeModal(null);
      setPromotionModal(null);
      setEditorFullscreen(false);
    };
  }, []);

  useEffect(() => {
    if (!defeatModal && !strikeModal && !promotionModal && !editorFullscreen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (promotionModal) setPromotionModal(null);
        else if (defeatModal) setDefeatModal(null);
        else if (strikeModal) setStrikeModal(null);
        else if (editorFullscreen) setEditorFullscreen(false);
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [defeatModal, strikeModal, promotionModal, editorFullscreen]);

  // Sincroniza vidas e chamados entregues quando o servidor entrega novos props (ex: após recuperar vida pela Navbar)
  const completedPropKey = [...initialCompletedCodes].sort().join(",");
  const [prevSyncKey, setPrevSyncKey] = useState(`${initialUser.lives}|${completedPropKey}`);
  const currentSyncKey = `${initialUser.lives}|${completedPropKey}`;
  if (prevSyncKey !== currentSyncKey) {
    setPrevSyncKey(currentSyncKey);
    setLives(initialUser.lives);
    setCompletedCodes(new Set(initialCompletedCodes));
    if (initialUser.lives > 0 && defeatModal) {
      setDefeatModal(null);
    }
  }

  const currentCode = codeByTicket[activeTicket.code] ?? activeTicket.starterCode;
  const completedInTrackCount = Array.from(completedCodes).filter((code) =>
    trackTicketCodes.has(code)
  ).length;
  const career = getCareerRank(completedCodes.size);
  const isBlocked = lives <= 0;
  const isActiveTicketDone = completedCodes.has(activeTicket.code);

  const filteredTickets =
    difficultyFilter === "ALL"
      ? trackTickets
      : trackTickets.filter((t) => t.difficulty === difficultyFilter);

  function selectTicket(ticket: OfficeTicket) {
    setActiveTicket(ticket);
    setWalkTriggerKey((k) => k + 1);
    setMissionState("idle");
    setCustomNpcSpeech(null);
    setLastXpEarned(null);
    setTestOutput(null);
    setShowHint(false);
  }

  function handleRunLocalTests() {
    const res = runTicketTests(activeTicket.code, currentCode);
    setTestOutput(res);
    setMissionState("working");
    if (res.allPassed) {
      setCustomNpcSpeech(
        "Todos os testes locais passaram! Pode clicar em 'Fazer Deploy' para subir em produção!"
      );
    } else {
      setCustomNpcSpeech(
        "Quase lá! Alguns testes ainda falharam no ambiente local — revisa a saída ali embaixo (testar localmente não gasta vidas)."
      );
    }
  }

  function triggerDefeatScreen() {
    const picked = pickDefeatMessage(recentDefeatIndicesRef.current);
    recentDefeatIndicesRef.current = [...recentDefeatIndicesRef.current.slice(-5), picked.index];
    setDefeatModal(picked.message);
    setCustomNpcSpeech(picked.message.speech);
  }

  async function handleDeploy() {
    if (deploying || isBlocked) return;
    setDeploying(true);
    try {
      const res = await fetch("/api/tickets/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCode: activeTicket.code,
          code: currentCode,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        deployed?: boolean;
        xpEarned?: number;
        npcSpeech?: string;
        message?: string;
        error?: string;
        promotedTo?: CareerRankInfo | null;
        evaluation?: {
          allPassed: boolean;
          compileError: string | null;
          results: TicketTestCaseResult[];
        };
        user?: {
          lives: number;
        };
      };

      if (data.evaluation) {
        setTestOutput(data.evaluation);
      }

      const nextLives = data.user?.lives ?? lives;
      if (data.user) {
        setLives(data.user.lives);
      }

      if (res.status === 403 && data.error === "NO_LIVES") {
        setLives(0);
        setMissionState("failed");
        setStrikeWarning(null);
        triggerDefeatScreen();
        return;
      }

      if (!res.ok) {
        setMissionState("failed");
        setCustomNpcSpeech(
          data.error ||
            data.message ||
            "Não foi possível concluir o deploy agora. Verifique sua trilha ativa e tente novamente."
        );
        return;
      }

      if (data.deployed) {
        setCompletedCodes((prev) => new Set(prev).add(activeTicket.code));
        setMissionState("success");
        setStrikeWarning(null);
        setStrikeModal(null);
        setDefeatModal(null);
        setEditorFullscreen(false);
        setLastXpEarned(data.xpEarned ?? 0);
        setCustomNpcSpeech(data.npcSpeech || activeTicket.npc.successSpeech);
        if (data.promotedTo) {
          setPromotionModal(data.promotedTo);
        }
        router.refresh();
      } else {
        setMissionState("failed");
        if (nextLives <= 0) {
          setStrikeWarning(null);
          setStrikeModal(null);
          setEditorFullscreen(false);
          triggerDefeatScreen();
        } else {
          const picked = pickStrikeWarning(
            nextLives,
            initialUser.maxLives,
            recentWarningKeysRef.current
          );
          recentWarningKeysRef.current = [
            ...recentWarningKeysRef.current.slice(-6),
            picked.key,
          ];
          setStrikeWarning(picked.message);
          setCustomNpcSpeech(picked.message.speech);
          setStrikeModal({
            warning: picked.message,
            livesRemaining: nextLives,
            maxLives: initialUser.maxLives,
            compileError: data.evaluation?.compileError ?? null,
            failedTests: (data.evaluation?.results ?? []).filter((r) => !r.passed),
          });
        }
        router.refresh();
      }
    } catch {
      setMissionState("failed");
      setCustomNpcSpeech(
        "Falha de conexão com o servidor de deploy. Tente novamente em instantes."
      );
    } finally {
      setDeploying(false);
    }
  }

  function handleNextOpenTicket() {
    const next = trackTickets.find(
      (t) => t.code !== activeTicket.code && !completedCodes.has(t.code)
    );
    if (next) {
      selectTicket(next);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="space-y-6">
      {/* Faixa da Trilha Ativa no Escritório */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage/35 bg-[#131915] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded border border-sage/40 bg-sage/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sage">
            {activeTrack.officeSlug === "python-do-zero"
              ? "Python 3 (.py)"
              : activeTrack.officeSlug === "logica-de-programacao"
                ? "Lógica & Algoritmos"
                : activeTrack.officeSlug === "html-e-css-na-pratica"
                  ? "HTML & CSS"
                  : activeTrack.officeSlug === "git-e-github-essencial"
                    ? "Git & GitHub"
                    : activeTrack.officeSlug === "sql-e-banco-de-dados"
                      ? "SQL & Banco"
                      : "JavaScript (.js)"}
          </span>
          <span className="font-semibold text-ink">
            Escritório da Trilha: {activeTrack.title}
          </span>
        </div>
        <Link
          href="/"
          className="font-mono text-[11px] font-semibold text-ember hover:underline"
        >
          Trocar de Trilha →
        </Link>
      </div>

      {/* Dica de Revisão na Trilha */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-ochre/30 bg-[#181511] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
          <p className="leading-relaxed text-ink-muted">
            <strong className="text-ink">Travou em algum chamado ou bateu dúvida?</strong> Volte
            para a trilha <strong className="text-ochre">{activeTrack.title}</strong> para revisar
            a teoria, exemplos e exercícios práticos — depois retorne aqui pronto para o deploy!
          </p>
        </div>
        <Link
          href="/#trilhas"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ochre/40 bg-ochre/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Revisar na Trilha</span>
        </Link>
      </div>

      {/* HUD de Carreira na Empresa */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              Cargo na Empresa
            </span>
            <Briefcase className="h-4 w-4 text-ember" />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <p className="text-lg font-bold text-ink">{career.role}</p>
            <CareerBadge completedTickets={completedCodes.size} compact />
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            {career.nextRole
              ? career.neededForNext === 1
                ? `Falta 1 chamado para ${career.nextRole}`
                : `Faltam ${career.neededForNext} chamados para ${career.nextRole}`
              : "Topo da carreira alcançado!"}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              Chamados Entregues
            </span>
            <CheckCircle2 className="h-4 w-4 text-sage" />
          </div>
          <p className="mt-1.5 font-mono text-lg font-bold text-ink">
            {completedInTrackCount}/{trackTickets.length}{" "}
            <span className="font-sans text-xs font-normal text-ink-muted">em produção</span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-sage transition-all"
              style={{
                width: `${Math.round((completedInTrackCount / Math.max(1, trackTickets.length)) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              Pontuação por Nível
            </span>
            <Zap className="h-4 w-4 text-ochre" />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
            <span className="rounded border border-sage/35 bg-sage/10 px-2 py-0.5 text-sage">
              Jr +50
            </span>
            <span className="rounded border border-ochre/35 bg-ochre/10 px-2 py-0.5 text-ochre">
              Pl +100
            </span>
            <span className="rounded border border-ember/40 bg-ember/10 px-2 py-0.5 text-ember">
              Sr +180
            </span>
          </div>
        </div>
      </div>

      {/* Cena 2D Pixel Art com NPC andando até a mesa + Balão de Fala */}
      <OfficeScene2D
        key={`${activeTicket.code}-${walkTriggerKey}`}
        ticket={activeTicket}
        playerName={initialUser.name}
        playerColorHex={initialUser.avatarColorHex}
        deskItems={initialUser.deskItems ?? []}
        missionState={missionState}
        customSpeech={customNpcSpeech}
        lastXpEarned={lastXpEarned}
        onAcceptMission={() =>
          workstationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        onReplayWalk={() => setWalkTriggerKey((k) => k + 1)}
      />

      {/* Aviso de Strike (quando erra deploy e ainda restam vidas) */}
      {strikeWarning && !isBlocked && (
        <div className="flex flex-col gap-2 rounded-xl border border-ochre/40 bg-[#1C1812] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
            <div>
              <p className="font-mono text-xs font-bold text-ochre">
                {strikeWarning.badge} • {strikeWarning.headline}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Dica: clique em <strong className="text-ink">Testar Localmente</strong> antes de
                fazer deploy — testes locais não descontam vidas!
              </p>
            </div>
          </div>
          <span className="shrink-0 font-mono text-xs font-semibold text-ember">
            Vidas: {lives}/{initialUser.maxLives}
          </span>
        </div>
      )}

      {/* Banner de Demissão quando entra no escritório já com 0 vidas */}
      {isBlocked && !defeatModal && (
        <div className="flex flex-col gap-3 rounded-xl border border-ember/50 bg-[#1D1211] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ember/40 bg-ember/15 text-ember">
              <Skull className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-ember">
                Expediente Bloqueado (5/5 Strikes — 0 Vidas)
              </p>
              <p className="text-xs text-ink-muted">
                O RH suspendeu seu acesso ao deploy após 5 erros. Revise 1 lição para voltar ao
                time agora!
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerDefeatScreen}
              className="rounded-lg border border-ember/40 bg-surface px-3 py-2 font-mono text-xs font-semibold text-ember hover:bg-elevated"
            >
              Ver carta do RH
            </button>
            <PracticeLifeModal
              lives={lives}
              maxLives={initialUser.maxLives}
              variant="button"
              buttonLabel="Revisar e ser recontratado (+1 vida)"
              onLifeEarned={(newLives) => {
                setLives(newLives);
                setMissionState("idle");
                setDefeatModal(null);
                setCustomNpcSpeech(
                  "Recontratado(a)! Boa volta ao time — agora bora rodar os testes locais e subir esse deploy!"
                );
              }}
            />
          </div>
        </div>
      )}

      {/* Área Principal: Backlog de Chamados + Estação de Trabalho (Editor & Preview) */}
      <div
        ref={workstationRef}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Coluna Esquerda: Fila de Chamados (Tickets) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                Fila de Chamados
              </h2>
              <span className="font-mono text-[11px] text-ink-subtle">
                {trackTickets.length - completedInTrackCount} abertos
              </span>
            </div>

            {/* Filtro de Dificuldade */}
            <div className="mb-3 grid grid-cols-4 gap-1 rounded-lg border border-line bg-canvas p-0.5 font-mono text-[10px]">
              {(["ALL", "JUNIOR", "PLENO", "SENIOR"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`rounded py-1 font-semibold transition ${
                    difficultyFilter === lvl
                      ? "bg-elevated text-ink"
                      : "text-ink-subtle hover:text-ink"
                  }`}
                >
                  {lvl === "ALL"
                    ? "Todos"
                    : lvl === "JUNIOR"
                      ? "Jr"
                      : lvl === "PLENO"
                        ? "Pl"
                        : "Sr"}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredTickets.map((ticket) => {
                const isSelected = ticket.code === activeTicket.code;
                const isDone = completedCodes.has(ticket.code);
                const meta = DIFF_META[ticket.difficulty];

                return (
                  <button
                    key={ticket.code}
                    type="button"
                    onClick={() => selectTicket(ticket)}
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-3 text-left transition ${
                      isSelected
                        ? "border-ember bg-elevated"
                        : isDone
                          ? "border-sage/30 bg-[#141916] hover:border-sage/55"
                          : "border-line bg-canvas hover:border-line-active"
                    }`}
                  >
                    <PixelNpcSprite npcId={ticket.npc.id} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-bold text-ink-subtle">
                          #{ticket.code} • {ticket.npc.name}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${meta.badge}`}
                        >
                          {meta.xp}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold leading-snug text-ink">
                        {ticket.title}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between text-[10px]">
                        <span className="text-ink-subtle">{ticket.department}</span>
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-sage">
                            <CheckCircle2 className="h-3 w-3" /> Entregue
                          </span>
                        ) : isSelected ? (
                          <span className="font-mono font-semibold text-ember">Na mesa</span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-ink-muted">
                            Chamar <ChevronRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Coluna Direita: Briefing + Editor de Código + Preview Ao Vivo */}
        <div className="space-y-5 lg:col-span-8">
          {/* Briefing e Critérios de Aceite */}
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-ember">
                    #{activeTicket.code}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      DIFF_META[activeTicket.difficulty].badge
                    }`}
                  >
                    {DIFF_META[activeTicket.difficulty].label} •{" "}
                    {DIFF_META[activeTicket.difficulty].xp}
                  </span>
                  <span className="font-mono text-xs text-ink-subtle">
                    Solicitado por {activeTicket.npc.name} ({activeTicket.npc.role})
                  </span>
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-ink">{activeTicket.title}</h3>
              </div>

              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
              >
                <HelpCircle className="h-3.5 w-3.5 text-ochre" />
                <span>{showHint ? "Ocultar dica" : "Pedir dica"}</span>
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {activeTicket.briefing}
            </p>

            <div className="mt-4 rounded-lg border border-line bg-canvas p-3.5">
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                Critérios de Aceite (Definition of Done)
              </p>
              <ul className="space-y-1.5 text-xs text-ink-muted">
                {activeTicket.acceptanceCriteria.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {showHint && (
              <div className="mt-3 rounded-lg border border-ochre/35 bg-ochre/10 p-3 font-mono text-xs text-ochre">
                Dica do Tech Lead: {activeTicket.hint}
              </div>
            )}
          </div>

          {/* Editor de Código + Ações */}
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-[#131211] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-ember" />
                <span className="font-mono text-xs font-medium text-ink">
                  {activeTicket.fileName}
                </span>
                <span className="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle sm:inline">
                  Tab indenta
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditorTall((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-1 font-mono text-[11px] text-ink-subtle transition hover:border-line-active hover:text-ink"
                >
                  <span>{editorTall ? "Altura padrão" : "Aumentar caixa"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorFullscreen(true)}
                  className="inline-flex items-center gap-1 rounded border border-line-active bg-elevated px-2 py-1 font-mono text-[11px] font-semibold text-ink transition hover:border-ember hover:text-ember"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Tela cheia</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCodeByTicket((prev) => ({
                      ...prev,
                      [activeTicket.code]: activeTicket.starterCode,
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-1 font-mono text-[11px] text-ink-subtle hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Resetar</span>
                </button>
              </div>
            </div>

            <textarea
              rows={editorTall ? 20 : 10}
              spellCheck={false}
              value={currentCode}
              onChange={(e) =>
                setCodeByTicket((prev) => ({
                  ...prev,
                  [activeTicket.code]: e.target.value,
                }))
              }
              onKeyDown={(e) =>
                handleCodeEditorKeyDown(
                  e,
                  currentCode,
                  (next) =>
                    setCodeByTicket((prev) => ({
                      ...prev,
                      [activeTicket.code]: next,
                    })),
                  activeTicket.language === "python" ? 4 : 2
                )
              }
              className={`w-full resize-y bg-[#131211] p-4 font-mono text-sm leading-relaxed text-[#E5E3DE] outline-none ${
                editorTall ? "min-h-[420px]" : "min-h-[220px]"
              }`}
            />

            {/* Barra de Ações */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                <Heart className="h-3.5 w-3.5 fill-ember/25 text-ember" />
                <span>
                  Vidas: {lives}/{initialUser.maxLives}
                </span>
              </div>

              {isBlocked ? (
                <PracticeLifeModal
                  lives={lives}
                  maxLives={initialUser.maxLives}
                  variant="button"
                  buttonLabel="Sem vidas — Revisar para +1 vida"
                  onLifeEarned={(newLives) => {
                    setLives(newLives);
                    setMissionState("idle");
                    setCustomNpcSpeech(
                      "Boa! Você recuperou 1 vida na revisão. Agora bora subir esse deploy!"
                    );
                  }}
                />
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunLocalTests}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-hover"
                  >
                    <Play className="h-3.5 w-3.5 text-sage" />
                    <span>Testar Localmente</span>
                  </button>
                  <button
                    type="button"
                    disabled={deploying}
                    onClick={handleDeploy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                  >
                    {deploying ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Rocket className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isActiveTicketDone
                        ? "Reenviar Deploy (Revisão)"
                        : `Fazer Deploy (+${activeTicket.xpReward} XP)`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Saída dos Testes Automatizados */}
          {testOutput && (
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink">
                  <Terminal className="h-3.5 w-3.5 text-ochre" />
                  Pipeline de Testes — #{activeTicket.code}
                </span>
                {testOutput.allPassed ? (
                  <span className="font-mono text-xs font-bold text-sage">
                    TODOS OS TESTES PASSARAM
                  </span>
                ) : (
                  <span className="font-mono text-xs font-bold text-ember">
                    FALHA NOS TESTES
                  </span>
                )}
              </div>

              {testOutput.compileError ? (
                <p className="rounded-lg border border-ember/40 bg-ember/10 p-3 font-mono text-xs text-ember">
                  {testOutput.compileError}
                </p>
              ) : (
                <div className="space-y-2">
                  {testOutput.results.map((tc, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                        tc.passed
                          ? "border-sage/30 bg-[#141916] text-ink"
                          : "border-ember/35 bg-[#1B1413] text-ink"
                      }`}
                    >
                      {tc.passed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                      )}
                      <div>
                        <p className="font-semibold">{tc.name}</p>
                        <p className="font-mono text-[11px] text-ink-muted">{tc.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {missionState === "success" && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sage/40 bg-sage/10 p-3.5">
                  <div className="text-xs font-semibold text-sage">
                    Chamado #{activeTicket.code} publicado em produção!
                    {lastXpEarned && lastXpEarned > 0
                      ? ` Você ganhou +${lastXpEarned} XP (total e semanal).`
                      : " (Chamado já entregue anteriormente.)"}
                  </div>
                  {completedInTrackCount < trackTickets.length && (
                    <button
                      type="button"
                      onClick={handleNextOpenTicket}
                      className="inline-flex items-center gap-1.5 rounded-md bg-sage px-3 py-1.5 font-mono text-xs font-bold text-[#100F0E] hover:brightness-110"
                    >
                      <span>Próximo Chamado</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

              {isBlocked && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ember">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>Você ficou sem vidas após quebrar produção. Restaure acima para continuar.</span>
                </div>
              )}
            </div>
          )}

          {/* Simulador / Preview Ao Vivo (para chamados UI JS) ou Guia Rápido (Lógica/Python) */}
          {activeTicket.code.startsWith("TK-") ? (
            <div className="space-y-2 rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-ink">
                  <Eye className="h-3.5 w-3.5 text-ember" />
                  Simulador ao Vivo da Feature
                </span>
                <span className="text-xs text-ink-subtle">
                  {activeTicket.solutionPreviewNote}
                </span>
              </div>
              <TicketLivePreview
                key={activeTicket.code}
                ticketCode={activeTicket.code}
                functionName={activeTicket.functionName}
                code={currentCode}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink">
                <Terminal className="h-3.5 w-3.5 text-sage" />
                <span>
                  Ambiente de Validação —{" "}
                  {activeTicket.language === "python" ? "Python 3" : "Lógica & Algoritmos"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {activeTicket.solutionPreviewNote} Clique em{" "}
                <strong className="text-ink">Testar Localmente</strong> para rodar todos os casos
                de teste sem gastar vidas, e quando ficar tudo verde faça o{" "}
                <strong className="text-ember">Deploy</strong>!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Editor em Tela Cheia */}
      {editorFullscreen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[72] flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={`Editor em tela cheia — ${activeTicket.fileName}`}
          >
            <div className="flex h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line-active bg-[#121110] shadow-2xl">
              {/* Cabeçalho Fullscreen */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Code2 className="h-4 w-4 text-ember" />
                  <span className="font-mono text-xs font-bold text-ember">
                    #{activeTicket.code}
                  </span>
                  <span className="text-xs font-bold text-ink">{activeTicket.title}</span>
                  <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
                    {activeTicket.fileName} • Tab indenta
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCodeByTicket((prev) => ({
                        ...prev,
                        [activeTicket.code]: activeTicket.starterCode,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-ink-muted hover:text-ink"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Resetar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorFullscreen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-1.5 font-mono text-[11px] font-semibold text-ink hover:border-ember hover:text-ember"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span>Sair da Tela Cheia (Esc)</span>
                  </button>
                </div>
              </div>

              {/* Corpo Fullscreen: Briefing compacto + Editor gigante + Saída */}
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col border-b border-line bg-canvas/80 p-4 lg:col-span-4 lg:overflow-y-auto lg:border-b-0 lg:border-r">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                    Briefing do Chamado
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {activeTicket.briefing}
                  </p>
                  <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                    Critérios de Aceite
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-ink-muted">
                    {activeTicket.acceptanceCriteria.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 rounded-lg border border-ochre/30 bg-ochre/10 p-3 text-[11px] text-ochre">
                    <strong>Dica:</strong> {activeTicket.hint}
                  </div>
                  {testOutput && (
                    <div className="mt-4 space-y-2 border-t border-line pt-3">
                      <p className="font-mono text-[10px] font-bold uppercase text-ink">
                        Resultado dos Testes:{" "}
                        <span className={testOutput.allPassed ? "text-sage" : "text-ember"}>
                          {testOutput.allPassed ? "TUDO VERDE" : "COM FALHAS"}
                        </span>
                      </p>
                      {testOutput.compileError ? (
                        <p className="rounded border border-ember/40 bg-ember/10 p-2 font-mono text-[11px] text-ember">
                          {testOutput.compileError}
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {testOutput.results.map((tc, i) => (
                            <div
                              key={i}
                              className={`rounded border px-2.5 py-1.5 text-[11px] ${
                                tc.passed
                                  ? "border-sage/30 bg-[#141916] text-sage"
                                  : "border-ember/35 bg-[#1B1413] text-ember"
                              }`}
                            >
                              <p className="font-semibold text-ink">{tc.name}</p>
                              <p className="font-mono text-[10px] text-ink-muted">{tc.details}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex min-h-0 flex-1 flex-col lg:col-span-8">
                  <textarea
                    spellCheck={false}
                    value={currentCode}
                    onChange={(e) =>
                      setCodeByTicket((prev) => ({
                        ...prev,
                        [activeTicket.code]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) =>
                      handleCodeEditorKeyDown(
                        e,
                        currentCode,
                        (next) =>
                          setCodeByTicket((prev) => ({
                            ...prev,
                            [activeTicket.code]: next,
                          })),
                        activeTicket.language === "python" ? 4 : 2
                      )
                    }
                    className="h-full min-h-[280px] w-full flex-1 resize-none bg-[#121110] p-5 font-mono text-sm leading-relaxed text-[#E5E3DE] outline-none"
                  />
                </div>
              </div>

              {/* Rodapé Fullscreen */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
                <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                  <Heart className="h-3.5 w-3.5 fill-ember/25 text-ember" />
                  <span>
                    Vidas: {lives}/{initialUser.maxLives}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunLocalTests}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-hover"
                  >
                    <Play className="h-3.5 w-3.5 text-sage" />
                    <span>Testar Localmente</span>
                  </button>
                  <button
                    type="button"
                    disabled={deploying || isBlocked}
                    onClick={handleDeploy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                  >
                    {deploying ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Rocket className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isActiveTicketDone
                        ? "Reenviar Deploy"
                        : `Fazer Deploy (+${activeTicket.xpReward} XP)`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modal de Strike / Deploy Reprovado (quando erra deploy e ainda tem vidas) */}
      {strikeModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[74] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="office-strike-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setStrikeModal(null);
            }}
          >
            <div className="animate-bubble-pop relative my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-ochre/70 bg-[#171410] shadow-2xl">
              <button
                type="button"
                onClick={() => setStrikeModal(null)}
                aria-label="Fechar aviso de deploy reprovado"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Faixa de Alerta Strike */}
              <div className="border-b border-ochre/35 bg-ochre/15 px-6 py-4">
                <div className="flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-widest text-ochre">
                  <AlertTriangle className="h-4 w-4" />
                  <span>{strikeModal.warning.badge} • DEPLOY REPROVADO</span>
                </div>
                <h2
                  id="office-strike-title"
                  className="mt-1 font-mono text-xl font-extrabold tracking-tight text-ink sm:text-2xl"
                >
                  {strikeModal.warning.headline}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Seu código falhou nos testes de produção e custou -1 vida.
                </p>
              </div>

              <div className="space-y-4 p-6">
                {/* Medidor de Strikes */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-ochre">STRIKES DE PRODUÇÃO</span>
                    <span className="font-bold text-ember">
                      {strikeModal.maxLives - strikeModal.livesRemaining} / {strikeModal.maxLives}{" "}
                      • RESTAM {strikeModal.livesRemaining} VIDAS
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {Array.from({ length: strikeModal.maxLives }).map((_, i) => {
                      const used = i < strikeModal.maxLives - strikeModal.livesRemaining;
                      return (
                        <div
                          key={i}
                          className={`h-2 rounded-full ${
                            used
                              ? "bg-ember shadow-[0_0_8px_rgba(224,90,71,0.45)]"
                              : "bg-elevated"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Chefe / NPC Pixel Art + Mensagem */}
                <div className="flex flex-col items-center gap-4 rounded-xl border border-line-active bg-surface p-4 sm:flex-row sm:items-start">
                  <div className="flex shrink-0 flex-col items-center">
                    <div className="rounded-xl border border-ochre/35 bg-[#1D1812] p-2">
                      <PixelNpcSprite
                        npcId={activeTicket.npc.id}
                        stepFrame={0}
                        facing="right"
                        size={72}
                      />
                    </div>
                    <span className="mt-1.5 font-mono text-[10px] font-bold text-ink">
                      {activeTicket.npc.name}
                    </span>
                    <span className="font-mono text-[9px] text-ink-subtle">
                      {activeTicket.npc.role}
                    </span>
                  </div>

                  <div className="space-y-2 text-center sm:text-left">
                    <p className="font-mono text-xs leading-relaxed text-ink">
                      &ldquo;{strikeModal.warning.speech}&rdquo;
                    </p>
                    <p className="rounded-md border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-sage">
                      Dica: clique em &ldquo;Testar Localmente&rdquo; antes do deploy — testes
                      locais são grátis e não tiram vidas!
                    </p>
                  </div>
                </div>

                {/* Resumo do erro */}
                {(strikeModal.compileError || strikeModal.failedTests.length > 0) && (
                  <div className="rounded-xl border border-ember/35 bg-[#1B1413] p-3.5 text-xs">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-ember">
                      O que falhou no pipeline:
                    </p>
                    {strikeModal.compileError ? (
                      <p className="mt-1 font-mono text-[11px] text-ink">
                        {strikeModal.compileError}
                      </p>
                    ) : (
                      <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-ink-muted">
                        {strikeModal.failedTests.slice(0, 2).map((tc, idx) => (
                          <li key={idx}>
                            <strong className="text-ink">✗ {tc.name}:</strong> {tc.details}
                          </li>
                        ))}
                        {strikeModal.failedTests.length > 2 && (
                          <li className="text-ember">
                            + {strikeModal.failedTests.length - 2} outro(s) teste(s) falharam.
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                )}

                {/* Ações */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    href="/#trilhas"
                    onClick={() => {
                      setStrikeModal(null);
                      setEditorFullscreen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink-muted transition hover:border-ochre hover:text-ochre"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Revisar na Trilha</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setStrikeModal(null)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-ochre px-5 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Corrigir Código</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Tela de Derrota / Demissão (5/5 Strikes — 0 Vidas) */}
      {defeatModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="office-defeat-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDefeatModal(null);
            }}
          >
            <div className="animate-bubble-pop relative my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-ember/70 bg-[#161211] shadow-2xl">
            <button
              type="button"
              onClick={() => setDefeatModal(null)}
              aria-label="Fechar tela de derrota"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Faixa de Alerta RH */}
            <div className="border-b border-ember/40 bg-ember/15 px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-widest text-ember">
                <Skull className="h-4 w-4" />
                <span>GAME OVER • AVISO DO RH</span>
              </div>
              <h2
                id="office-defeat-title"
                className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-ink"
              >
                {defeatModal.title}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">{defeatModal.subtitle}</p>
            </div>

            <div className="space-y-5 p-6">
              {/* Medidor de 5/5 Strikes */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold text-ember">STRIKES DE PRODUÇÃO</span>
                  <span className="font-bold text-ember">5 / 5 (SEM VIDAS)</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-2 rounded-full bg-ember shadow-[0_0_8px_rgba(224,90,71,0.45)]"
                    />
                  ))}
                </div>
              </div>

              {/* Chefe Pixel Art + Balão de Demissão */}
              <div className="flex flex-col items-center gap-4 rounded-xl border border-line-active bg-surface p-4 sm:flex-row sm:items-start">
                <div className="flex shrink-0 flex-col items-center">
                  <div className="rounded-xl border border-ember/35 bg-[#1D1312] p-2">
                    <PixelNpcSprite npcId={activeTicket.npc.id} stepFrame={0} facing="right" size={76} />
                  </div>
                  <span className="mt-1.5 font-mono text-[10px] font-bold text-ink">
                    {activeTicket.npc.name}
                  </span>
                  <span className="font-mono text-[9px] text-ink-subtle">
                    {activeTicket.npc.role}
                  </span>
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <p className="font-mono text-xs leading-relaxed text-ink">
                    &ldquo;{defeatModal.speech}&rdquo;
                  </p>
                  <p className="rounded-md border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-ochre">
                    {defeatModal.hrNote}
                  </p>
                </div>
              </div>

              {/* Ações para Recontratação */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink-muted transition hover:border-line-active hover:text-ink"
                >
                  Voltar às Trilhas
                </Link>

                <PracticeLifeModal
                  lives={lives}
                  maxLives={initialUser.maxLives}
                  variant="button"
                  buttonLabel="Provar valor — Revisar (+1 vida)"
                  onLifeEarned={(newLives) => {
                    setLives(newLives);
                    setDefeatModal(null);
                    setMissionState("idle");
                    setCustomNpcSpeech(
                      "Carta de demissão rasgada! Você provou seu valor na revisão — bora fazer esse deploy passar!"
                    );
                  }}
                />
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
      {/* Modal Animado de Promoção de Cargo */}
      {promotionModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="office-promotion-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPromotionModal(null);
            }}
          >
            <div className="animate-bubble-pop relative my-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-ochre/70 bg-[#161411] shadow-2xl">
              <button
                type="button"
                onClick={() => setPromotionModal(null)}
                aria-label="Fechar promoção"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="border-b border-ochre/35 bg-ochre/15 px-6 py-4">
                <div className="flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-widest text-ochre">
                  <Sparkles className="h-4 w-4" />
                  <span>PROMOÇÃO APROVADA • RH DEVLEARN</span>
                </div>
                <h2
                  id="office-promotion-title"
                  className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-ink"
                >
                  {promotionModal.role}
                </h2>
              </div>

              <div className="space-y-5 p-6">
                <div className="flex items-center gap-4 rounded-xl border border-line-active bg-surface p-4">
                  <div className="shrink-0 rounded-xl border border-ochre/35 bg-[#1D1912] p-2">
                    <PixelNpcSprite
                      npcId={activeTicket.npc.id}
                      stepFrame={1}
                      facing="right"
                      size={68}
                    />
                  </div>
                  <div className="space-y-2">
                    <CareerBadge completedTickets={completedCodes.size} />
                    <p className="font-mono text-xs leading-relaxed text-ink">
                      &ldquo;{promotionModal.promotionSpeech}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPromotionModal(null)}
                    className="rounded-lg bg-ochre px-5 py-2.5 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
                  >
                    Assumir Novo Cargo!
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
