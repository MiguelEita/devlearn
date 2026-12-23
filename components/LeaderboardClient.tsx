"use client";

import { useLayoutEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  Check,
  Clock,
  Crown,
  Flame,
  Loader2,
  Medal,
  Search,
  Swords,
  Trophy,
  UserMinus,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { getWeeklyLeague } from "@/lib/avatar-presets";
import { UserAvatar } from "@/components/UserAvatar";
import { CareerBadge } from "@/components/CareerBadge";

export interface RankedPlayer {
  id: string;
  name: string | null;
  username: string;
  title: string;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  equippedFrame?: string | null;
  xp: number;
  weeklyXp: number;
  streak: number;
  completedLessons: number;
  completedTickets: number;
  isFriend: boolean;
  isCurrentUser: boolean;
}

interface LeaderboardClientProps {
  players: RankedPlayer[];
  currentUserId: string;
  daysLeftInWeek: number;
}

export function LeaderboardClient({
  players,
  currentUserId,
  daysLeftInWeek,
}: LeaderboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"weekly" | "friends">("weekly");
  const [filterSearch, setFilterSearch] = useState("");
  const [friendUsername, setFriendUsername] = useState("");
  const [addingByUsername, setAddingByUsername] = useState(false);
  const [busyFriendId, setBusyFriendId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Estado local otimista para evitar flicker (Seguir -> Seguir -> Seguindo) e atualizar remoção na hora
  const propFriendKey = players
    .filter((p) => p.isFriend)
    .map((p) => p.id)
    .sort()
    .join(",");
  const [friendIds, setFriendIds] = useState<Set<string>>(
    () => new Set(players.filter((p) => p.isFriend).map((p) => p.id))
  );
  const [prevPropFriendKey, setPrevPropFriendKey] = useState(propFriendKey);
  if (prevPropFriendKey !== propFriendKey) {
    setPrevPropFriendKey(propFriendKey);
    setFriendIds(new Set(players.filter((p) => p.isFriend).map((p) => p.id)));
  }

  useLayoutEffect(() => {
    return () => {
      setFeedback(null);
    };
  }, []);

  const resolvedPlayers = players.map((p) => ({
    ...p,
    isFriend: friendIds.has(p.id),
  }));

  const currentUser =
    resolvedPlayers.find((p) => p.id === currentUserId) ?? resolvedPlayers[0];
  const league = getWeeklyLeague(currentUser?.weeklyXp ?? 0);

  const friendPlayers = resolvedPlayers.filter((p) => p.isFriend || p.isCurrentUser);
  const nonFriendSuggestions = resolvedPlayers.filter(
    (p) => !p.isFriend && !p.isCurrentUser
  );

  const baseDisplayed = tab === "weekly" ? resolvedPlayers : friendPlayers;
  const fq = filterSearch.trim().toLowerCase().replace(/^@+/, "");
  const displayedPlayers = fq
    ? baseDisplayed.filter(
        (p) =>
          p.username.toLowerCase().includes(fq) ||
          (p.name?.toLowerCase().includes(fq) ?? false) ||
          p.title.toLowerCase().includes(fq)
      )
    : baseDisplayed;

  const topThree = baseDisplayed.slice(0, 3);

  const currentFriendIdx = friendPlayers.findIndex((p) => p.isCurrentUser);
  const rivalAhead =
    currentFriendIdx > 0 ? friendPlayers[currentFriendIdx - 1] : null;
  const rivalBehind =
    currentFriendIdx >= 0 && currentFriendIdx + 1 < friendPlayers.length
      ? friendPlayers[currentFriendIdx + 1]
      : null;

  async function handleAddFriendByUsername(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = friendUsername.trim();
    if (!cleaned) return;

    setAddingByUsername(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleaned }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        friend?: { id: string; username: string };
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Não foi possível adicionar amigo.",
        });
        return;
      }
      if (data.friend?.id) {
        setFriendIds((prev) => new Set(prev).add(data.friend!.id));
      }
      setFriendUsername("");
      setFeedback({
        type: "success",
        message: `@${data.friend?.username ?? cleaned} agora é seu amigo!`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão ao adicionar amigo." });
    } finally {
      setAddingByUsername(false);
    }
  }

  async function handleToggleFriend(player: RankedPlayer) {
    const wasFriend = friendIds.has(player.id);
    setBusyFriendId(player.id);
    setFeedback(null);

    // Atualização otimista imediata (zero flicker!)
    setFriendIds((prev) => {
      const next = new Set(prev);
      if (wasFriend) next.delete(player.id);
      else next.add(player.id);
      return next;
    });

    try {
      const url = wasFriend
        ? `/api/friends?friendId=${encodeURIComponent(player.id)}`
        : "/api/friends";
      const res = await fetch(url, {
        method: wasFriend ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: player.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        // Reverte caso o servidor rejeite
        setFriendIds((prev) => {
          const next = new Set(prev);
          if (wasFriend) next.add(player.id);
          else next.delete(player.id);
          return next;
        });
        setFeedback({ type: "error", message: data.error || "Erro ao atualizar amizade." });
        return;
      }
      setFeedback({
        type: "success",
        message: wasFriend
          ? `@${player.username} foi removido dos seus amigos.`
          : `@${player.username} adicionado aos seus amigos!`,
      });
      router.refresh();
    } catch {
      setFriendIds((prev) => {
        const next = new Set(prev);
        if (wasFriend) next.add(player.id);
        else next.delete(player.id);
        return next;
      });
      setFeedback({ type: "error", message: "Erro de conexão ao atualizar amizade." });
    } finally {
      setBusyFriendId(null);
    }
  }

  const nextLeagueProgress =
    league.nextLeagueXp && currentUser
      ? Math.min(
          100,
          Math.round(
            ((currentUser.weeklyXp - league.minXp) /
              Math.max(1, league.nextLeagueXp - league.minXp)) *
              100
          )
        )
      : 100;

  return (
    <div className="space-y-7">
      {/* Cabeçalho da Liga Semanal */}
      <section className="flex flex-col gap-5 border-b border-line pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${league.accent}`}
            >
              <Trophy className="h-3.5 w-3.5" />
              {league.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-0.5 font-mono text-xs text-ink-muted">
              <Clock className="h-3.5 w-3.5 text-ochre" />
              {daysLeftInWeek === 0
                ? "Último dia da semana"
                : `${daysLeftInWeek} ${daysLeftInWeek === 1 ? "dia restante" : "dias restantes"}`}
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-ink">
            Ranking Semanal &amp; Amigos
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted">
            Cada lição concluída soma XP na sua liga semanal. Adicione amigos para acompanhar o
            duelo direto toda semana.
          </p>
        </div>

        {currentUser && (
          <div className="min-w-[260px] rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">Seu XP da semana</span>
              <span className="font-mono text-base font-bold text-sage">
                +{currentUser.weeklyXp} XP
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
              <div
                className="h-full rounded-full bg-ember transition-all"
                style={{ width: `${nextLeagueProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-subtle">
              {league.nextLeagueName && league.nextLeagueXp
                ? `Faltam ${Math.max(0, league.nextLeagueXp - currentUser.weeklyXp)} XP para ${league.nextLeagueName}`
                : "Você está na liga mais alta da semana."}
            </p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Coluna Principal */}
        <div className="space-y-5 lg:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab("weekly")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                  tab === "weekly"
                    ? "bg-elevated text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Trophy className="h-3.5 w-3.5 text-ochre" />
                <span>Liga Semanal ({players.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("friends")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                  tab === "friends"
                    ? "bg-elevated text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Swords className="h-3.5 w-3.5 text-ember" />
                <span>Amigos ({Math.max(0, friendPlayers.length - 1)})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                placeholder="Filtrar competidores..."
                className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder-ink-subtle outline-none focus:border-line-active"
              />
            </div>
          </div>

          {/* Duelo Semanal Entre Amigos */}
          {tab === "friends" && currentUser && (
            <div className="rounded-xl border border-line-active bg-surface p-5">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ember">
                <Swords className="h-3.5 w-3.5" />
                <span>Duelo Semanal</span>
              </div>

              {friendPlayers.length <= 1 ? (
                <p className="mt-2 text-sm text-ink-muted">
                  Adicione amigos no painel ao lado (ou pela barra de pesquisa no topo) para
                  iniciar sua disputa semanal.
                </p>
              ) : rivalAhead ? (
                <div className="mt-2.5 space-y-2.5">
                  <p className="text-sm text-ink">
                    Você está em{" "}
                    <span className="font-mono font-bold text-ochre">
                      #{currentFriendIdx + 1}
                    </span>{" "}
                    entre seus amigos — faltam{" "}
                    <span className="font-mono font-bold text-ember">
                      {Math.max(1, rivalAhead.weeklyXp - currentUser.weeklyXp + 1)} XP
                    </span>{" "}
                    para passar{" "}
                    <span className="font-bold">
                      {rivalAhead.name || rivalAhead.username}
                    </span>{" "}
                    (@{rivalAhead.username}).
                  </p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full bg-ember"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (currentUser.weeklyXp / Math.max(1, rivalAhead.weeklyXp)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-sage">
                  <Crown className="h-4 w-4 text-ochre" />
                  <span>
                    Você lidera entre seus amigos esta semana!
                    {rivalBehind
                      ? currentUser.weeklyXp - rivalBehind.weeklyXp === 0
                        ? ` (empatado com @${rivalBehind.username})`
                        : ` (${currentUser.weeklyXp - rivalBehind.weeklyXp} XP à frente de @${rivalBehind.username})`
                      : ""}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Pódio Top 3 */}
          {!fq && topThree.length >= 2 && (
            <div
              className={`grid grid-cols-1 gap-3 ${
                topThree.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
              }`}
            >
              {topThree.map((player, idx) => {
                const rankBorder =
                  idx === 0
                    ? "border-ochre/45"
                    : idx === 1
                      ? "border-line-active"
                      : "border-[#C97B53]/35";
                const rankTag =
                  idx === 0
                    ? "bg-ochre text-[#100F0E]"
                    : idx === 1
                      ? "bg-[#C7C4BC] text-[#100F0E]"
                      : "bg-[#C97B53] text-[#100F0E]";

                return (
                  <Link
                    key={player.id}
                    href={`/u/${player.username}`}
                    className={`group flex flex-col items-center rounded-xl border bg-surface p-4 text-center transition hover:border-ember/60 ${rankBorder}`}
                  >
                    <span
                      className={`mb-2 inline-flex h-5 items-center rounded px-2 font-mono text-[11px] font-bold ${rankTag}`}
                    >
                      #{idx + 1}
                    </span>
                    <UserAvatar
                      name={player.name}
                      username={player.username}
                      avatarUrl={player.avatarUrl}
                      avatarColor={player.avatarColor}
                      avatarIcon={player.avatarIcon}
                      avatarFrame={player.equippedFrame}
                      size="lg"
                    />
                    <p className="mt-2.5 max-w-full truncate text-sm font-bold text-ink transition group-hover:text-ember">
                      {player.name || player.username}
                    </p>
                    <p className="font-mono text-xs text-ink-subtle">@{player.username}</p>
                    <div className="mt-2.5 flex items-center gap-1 font-mono text-sm font-bold text-sage">
                      <Zap className="h-3.5 w-3.5" />
                      {player.weeklyXp} XP
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Lista Completa */}
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
              <span>Classificação Semanal</span>
              <span className="inline-flex items-center gap-1 text-sage">
                <ArrowUp className="h-3 w-3" />
                Top 3 promovidos
              </span>
            </div>

            <div className="divide-y divide-line">
              {displayedPlayers.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-ink-muted">
                  Nenhum competidor encontrado para &ldquo;{filterSearch.trim()}&rdquo;.
                </div>
              ) : (
              displayedPlayers.map((player) => {
                const rank = baseDisplayed.findIndex((p) => p.id === player.id) + 1;
                const isBusy = busyFriendId === player.id;

                return (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 transition sm:px-5 ${
                      player.isCurrentUser ? "bg-elevated/90" : "hover:bg-elevated/40"
                    }`}
                  >
                    {/* Esquerda: Posição + XP + Avatar + Perfil */}
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          rank === 1
                            ? "bg-ochre/15 text-ochre"
                            : rank === 2
                              ? "bg-elevated text-ink"
                              : rank === 3
                                ? "bg-[#C97B53]/15 text-[#E09F7D]"
                                : "bg-canvas text-ink-subtle"
                        }`}
                      >
                        {rank <= 3 ? <Medal className="h-4 w-4" /> : `#${rank}`}
                      </div>

                      {/* XP fixo à esquerda, alinhado em coluna */}
                      <div className="w-[74px] shrink-0 rounded-lg border border-line bg-canvas px-2 py-1 text-left sm:w-[88px]">
                        <p className="font-mono text-xs font-bold text-sage sm:text-sm">
                          {player.weeklyXp} XP
                        </p>
                        <p className="font-mono text-[10px] text-ink-subtle">
                          Total {player.xp}
                        </p>
                      </div>

                      <Link
                        href={`/u/${player.username}`}
                        className="group flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <UserAvatar
                          name={player.name}
                          username={player.username}
                          avatarUrl={player.avatarUrl}
                          avatarColor={player.avatarColor}
                          avatarIcon={player.avatarIcon}
                          avatarFrame={player.equippedFrame}
                          size="md"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-ink transition group-hover:text-ember">
                              {player.name || player.username}
                            </span>
                            {player.isCurrentUser && (
                              <span className="rounded bg-ember/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ember">
                                Você
                              </span>
                            )}
                            <CareerBadge completedTickets={player.completedTickets} compact />
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                            <span className="truncate font-mono">@{player.username}</span>
                            <span className="hidden sm:inline">•</span>
                            <span className="hidden truncate text-ink-subtle sm:inline">
                              {player.title}
                            </span>
                            <span className="inline-flex items-center gap-0.5 font-mono text-ochre">
                              <Flame className="h-3 w-3" />
                              {player.streak}d
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>

                    {/* Direita: Desafiar X1 + Botão Seguir / Seguindo */}
                    <div className="flex shrink-0 items-center gap-1.5">
                      {!player.isCurrentUser ? (
                        <>
                          <Link
                            href={`/duels?challenge=${player.id}`}
                            title={`Desafiar @${player.username} no X1`}
                            className="inline-flex items-center gap-1 rounded-lg border border-ochre/35 bg-ochre/10 px-2 py-1.5 font-mono text-[11px] font-bold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
                          >
                            <Swords className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">X1</span>
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleFriend(player)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                              player.isFriend
                                ? "border-sage/35 bg-sage/10 text-sage hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
                                : "border-line-active bg-canvas text-ink hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : player.isFriend ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Seguindo</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Seguir</span>
                              </>
                            )}
                          </button>
                        </>
                      ) : (
                        <Link
                          href="/profile"
                          className="inline-flex items-center rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] font-semibold text-ink-muted transition hover:border-line-active hover:text-ink"
                        >
                          Perfil
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Adicionar por @username */}
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="mb-2 flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-ember" />
              <h2 className="text-sm font-bold text-ink">Adicionar Amigo</h2>
            </div>
            <p className="mb-3.5 text-xs text-ink-muted">
              Digite o <span className="font-mono text-ink">@username</span> de outro dev para
              competir juntos.
            </p>

            <form onSubmit={handleAddFriendByUsername} className="space-y-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={friendUsername}
                  onChange={(e) => setFriendUsername(e.target.value)}
                  placeholder="Ex: @carlosdev ou rafaship"
                  className="w-full rounded-lg border border-line-active bg-canvas py-2 pl-8 pr-3 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <button
                type="submit"
                disabled={addingByUsername || friendUsername.trim().length < 2}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {addingByUsername ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UserPlus className="h-3.5 w-3.5" />
                )}
                <span>Adicionar Amigo</span>
              </button>
            </form>

            {feedback && (
              <p
                className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                  feedback.type === "success"
                    ? "border-sage/35 bg-sage/10 text-sage"
                    : "border-ember/35 bg-ember/10 text-ember"
                }`}
              >
                {feedback.message}
              </p>
            )}
          </div>

          {/* Sugestões */}
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="mb-3.5 flex items-center gap-2">
              <Users className="h-4 w-4 text-ochre" />
              <h2 className="text-sm font-bold text-ink">Devs para Desafiar</h2>
            </div>

            {nonFriendSuggestions.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Você já adicionou todos os devs da plataforma!
              </p>
            ) : (
              <div className="space-y-2">
                {nonFriendSuggestions.slice(0, 5).map((dev) => {
                  const isBusy = busyFriendId === dev.id;
                  return (
                    <div
                      key={dev.id}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-line bg-canvas p-2.5"
                    >
                      <Link
                        href={`/u/${dev.username}`}
                        className="group flex min-w-0 flex-1 items-center gap-2"
                      >
                        <UserAvatar
                          name={dev.name}
                          username={dev.username}
                          avatarUrl={dev.avatarUrl}
                          avatarColor={dev.avatarColor}
                          avatarIcon={dev.avatarIcon}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink transition group-hover:text-ember">
                            {dev.name || dev.username}
                          </p>
                          <p className="truncate font-mono text-[11px] text-sage">
                            {dev.weeklyXp} XP{" "}
                            <span className="text-ink-subtle">• @{dev.username}</span>
                          </p>
                        </div>
                      </Link>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleFriend(dev)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line-active bg-elevated px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" />
                            <span>Seguir</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lista de Amigos */}
          {friendPlayers.length > 1 && (
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-ink">Seus Amigos</h2>
                <span className="font-mono text-xs text-sage">
                  {friendPlayers.length - 1}
                </span>
              </div>
              <div className="space-y-2">
                {friendPlayers
                  .filter((p) => !p.isCurrentUser)
                  .map((friend) => (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2"
                    >
                      <Link
                        href={`/u/${friend.username}`}
                        className="group flex min-w-0 flex-1 items-center gap-2"
                      >
                        <UserAvatar
                          name={friend.name}
                          username={friend.username}
                          avatarUrl={friend.avatarUrl}
                          avatarColor={friend.avatarColor}
                          avatarIcon={friend.avatarIcon}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink transition group-hover:text-ember">
                            {friend.name || friend.username}
                          </p>
                          <p className="font-mono text-[11px] text-sage">
                            {friend.weeklyXp} XP/sem
                          </p>
                        </div>
                      </Link>
                      <div className="flex shrink-0 items-center gap-1">
                        <Link
                          href={`/duels?challenge=${friend.id}`}
                          title={`Desafiar @${friend.username} no X1`}
                          className="inline-flex items-center gap-1 rounded-md border border-ochre/35 bg-ochre/10 px-2 py-1 font-mono text-[10px] font-bold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
                        >
                          <Swords className="h-3 w-3" />
                          <span>X1</span>
                        </Link>
                        <button
                          type="button"
                          disabled={busyFriendId === friend.id}
                          onClick={() => handleToggleFriend(friend)}
                          title="Deixar de seguir / Remover amigo"
                          aria-label={`Remover ${friend.name || friend.username}`}
                          className="rounded-md p-1.5 text-ink-subtle transition hover:bg-ember/15 hover:text-ember disabled:opacity-50"
                        >
                          {busyFriendId === friend.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserMinus className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
