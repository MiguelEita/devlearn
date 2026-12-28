"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Check,
  Flame,
  Loader2,
  MessageSquare,
  Pencil,
  Swords,
  Trophy,
  UserMinus,
  UserPlus,
  Zap,
} from "lucide-react";
import { getAvatarColorPreset, getWeeklyLeague } from "@/lib/avatar-presets";
import type { AchievementItem, ActivityCalendarData } from "@/lib/achievements";
import { UserAvatar } from "@/components/UserAvatar";
import { AchievementsPanel } from "@/components/AchievementsPanel";
import { SocialLinksBar } from "@/components/SocialLinksBar";
import { CareerBadge } from "@/components/CareerBadge";
import { ProfileOfficeShowcase } from "@/components/ProfileOfficeShowcase";
import {
  CertificatesSection,
  type CertificateTrackRow,
} from "@/components/CertificatesSection";
import {
  UserActivityFeed,
  type ProfileActivityComment,
  type ProfileActivityPost,
} from "@/components/UserActivityFeed";

export interface PublicProfileUser {
  id: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  title: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  equippedFrame?: string | null;
  equippedDeskItems?: string[];
  xp: number;
  weeklyXp: number;
  streak: number;
  completedLessons: number;
  completedTickets: number;
  friendsCount: number;
}

interface PublicProfileClientProps {
  profile: PublicProfileUser;
  isOwnProfile: boolean;
  initialIsFriend: boolean;
  achievements: AchievementItem[];
  activityCalendar: ActivityCalendarData;
  certificateTracks: CertificateTrackRow[];
  posts: ProfileActivityPost[];
  comments: ProfileActivityComment[];
}

export function PublicProfileClient({
  profile,
  isOwnProfile,
  initialIsFriend,
  achievements,
  activityCalendar,
  certificateTracks,
  posts,
  comments,
}: PublicProfileClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"achievements" | "community">("achievements");
  const [isFriend, setIsFriend] = useState(initialIsFriend);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const colorPreset = getAvatarColorPreset(profile.avatarColor);
  const league = getWeeklyLeague(profile.weeklyXp);
  const level = Math.floor(profile.xp / 100) + 1;
  const displayName = profile.name || profile.username;

  async function handleToggleFriend() {
    const wasFriend = isFriend;
    setBusy(true);
    setFeedback(null);
    setIsFriend(!wasFriend);
    try {
      const url = wasFriend
        ? `/api/friends?friendId=${encodeURIComponent(profile.id)}`
        : "/api/friends";
      const res = await fetch(url, {
        method: wasFriend ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: profile.id }),
      });
      if (!res.ok) {
        setIsFriend(wasFriend);
        return;
      }
      setFeedback(
        wasFriend
          ? `@${profile.username} removido dos seus amigos.`
          : `@${profile.username} adicionado aos seus amigos!`
      );
      router.refresh();
    } catch {
      setIsFriend(wasFriend);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar ao Ranking</span>
        </Link>

        {isOwnProfile ? (
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ember"
          >
            <Pencil className="h-3.5 w-3.5 text-ember" />
            <span>Editar meu perfil</span>
          </Link>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/duels?challenge=${profile.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ochre/45 bg-ochre/15 px-3 py-1.5 text-xs font-bold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Desafiar X1</span>
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={handleToggleFriend}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                isFriend
                  ? "border-sage/35 bg-sage/10 text-sage hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
                  : "border-ember bg-ember text-[#100F0E] hover:bg-ember-hover"
              }`}
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isFriend ? (
                <>
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>Deixar de Seguir</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Seguir</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-sage/35 bg-sage/10 px-4 py-2.5 text-xs font-medium text-sage">
          <Check className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Cabeçalho do Perfil Público */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className={`h-24 w-full ${colorPreset.banner} border-b border-line`} />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-2xl bg-canvas p-1 ring-1 ring-line-active">
                <UserAvatar
                  name={profile.name}
                  username={profile.username}
                  avatarUrl={profile.avatarUrl}
                  avatarColor={profile.avatarColor}
                  avatarIcon={profile.avatarIcon}
                  avatarFrame={profile.equippedFrame}
                  size="xl"
                />
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-ink">
                    {displayName}
                  </h1>
                  <span className="rounded border border-line-active bg-elevated px-2 py-0.5 font-mono text-xs text-ink-muted">
                    Nível {level}
                  </span>
                  <CareerBadge completedTickets={profile.completedTickets} />
                </div>
                <p className="font-mono text-xs text-ink-muted">
                  @{profile.username} • {profile.title}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${league.accent}`}
              >
                <Trophy className="h-3.5 w-3.5" />
                {league.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-sage">
                <Zap className="h-3.5 w-3.5" />
                {profile.xp} XP
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ochre">
                <Flame className="h-3.5 w-3.5" />
                {profile.streak} {profile.streak === 1 ? "dia" : "dias"}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {profile.bio && (
              <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
                {profile.bio}
              </p>
            )}
            <SocialLinksBar
              githubUrl={profile.githubUrl}
              linkedinUrl={profile.linkedinUrl}
              instagramUrl={profile.instagramUrl}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                XP Semanal
              </p>
              <p className="mt-1 font-mono text-base font-bold text-sage">
                +{profile.weeklyXp} XP
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Lições Concluídas
              </p>
              <p className="mt-1 font-mono text-base font-bold text-ink">
                {profile.completedLessons}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Chamados 2D
              </p>
              <p className="mt-1 font-mono text-base font-bold text-ember">
                {profile.completedTickets}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Amigos
              </p>
              <p className="mt-1 font-mono text-base font-bold text-ochre">
                {profile.friendsCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Escritório 2D Personalizado visível no Perfil Público */}
      <ProfileOfficeShowcase
        ownerName={displayName}
        avatarColor={profile.avatarColor}
        deskItems={profile.equippedDeskItems ?? []}
        completedTickets={profile.completedTickets}
        isOwnProfile={isOwnProfile}
      />

      {/* Abas: Conquistas | Comentários & Posts na Comunidade */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("achievements")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
            tab === "achievements"
              ? "bg-elevated text-ink"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Award className="h-3.5 w-3.5 text-ochre" />
          <span>Conquistas &amp; Atividade</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("community")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
            tab === "community"
              ? "bg-elevated text-ink"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5 text-ember" />
          <span>
            Comunidade &amp; Comentários ({posts.length + comments.length})
          </span>
        </button>
      </div>

      {tab === "achievements" ? (
        <div className="space-y-6">
          <CertificatesSection tracks={certificateTracks} canIssue={isOwnProfile} />
          <AchievementsPanel
            achievements={achievements}
            calendar={activityCalendar}
          />
        </div>
      ) : (
        <UserActivityFeed
          posts={posts}
          comments={comments}
          userLabel={displayName}
        />
      )}
    </div>
  );
}
