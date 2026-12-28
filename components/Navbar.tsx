import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Flame, Terminal, Zap } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { DISCORD_INVITE_URL, isUserAdmin } from "@/lib/site-config";
import { NavLinks } from "@/components/NavLinks";
import { AppMenuDrawer } from "@/components/AppMenuDrawer";
import { GlobalSearch } from "@/components/GlobalSearch";
import { UserAvatar } from "@/components/UserAvatar";
import { LogoutButton } from "@/components/LogoutButton";
import { PracticeLifeModal } from "@/components/PracticeLifeModal";
import { DiscordLogo } from "@/components/DiscordIcon";
import { NotificationBell } from "@/components/NotificationBell";

async function NavbarRightSection() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Entrar no Discord da comunidade DevLearn"
          aria-label="Discord da comunidade DevLearn"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5865F2]/35 bg-[#5865F2]/15 text-[#8A94FF] transition hover:bg-[#5865F2] hover:text-white"
        >
          <DiscordLogo className="h-4 w-4" />
        </a>
        <Link
          href="/login"
          className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-line-active hover:text-ink"
        >
          Entrar
        </Link>
        <Link
          href="/login?mode=register"
          className="rounded-lg bg-ember px-3.5 py-1.5 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover"
        >
          Criar Conta
        </Link>
      </div>
    );
  }

  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, read: false },
  });

  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
      <GlobalSearch />

      <NotificationBell initialUnreadCount={unreadNotifications} />

      <a
        href={DISCORD_INVITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="Discord da Comunidade — Salas de Estudo e Bate-Papo"
        aria-label="Discord da Comunidade"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5865F2]/35 bg-[#5865F2]/15 text-[#8A94FF] transition hover:bg-[#5865F2] hover:text-white"
      >
        <DiscordLogo className="h-4 w-4" />
      </a>

      <div className="flex items-center gap-1.5">
        <div
          title="Ofensiva diária"
          className="flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-xs font-semibold text-ochre"
        >
          <Flame className="h-3.5 w-3.5" />
          <span>{user.streak}</span>
        </div>

        <div
          title="Experiência acumulada"
          className="hidden items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-xs font-semibold text-ink sm:flex"
        >
          <Zap className="h-3.5 w-3.5 text-sage" />
          <span>{user.xp}</span>
          <span className="hidden text-[11px] font-normal text-ink-subtle xl:inline">XP</span>
        </div>

        <PracticeLifeModal
          lives={user.lives}
          maxLives={user.maxLives}
          variant="navbar"
        />

        <Link
          href="/profile"
          title="Seu perfil e customização"
          className="hidden items-center gap-2 rounded-lg border border-transparent py-1 pl-1 pr-1.5 transition hover:border-line hover:bg-surface lg:flex"
        >
          <UserAvatar
            name={user.name}
            username={user.username}
            avatarUrl={user.avatarUrl}
            avatarColor={user.avatarColor}
            avatarIcon={user.avatarIcon}
            avatarFrame={user.equippedFrame}
            size="sm"
          />
          <span className="hidden max-w-[78px] truncate text-xs font-medium text-ink 2xl:inline">
            {user.name || user.username}
          </span>
        </Link>

        <LogoutButton />
      </div>
    </div>
  );
}

async function AuthenticatedNavControls() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null;

  const pendingDuelsCount = await prisma.duel.count({
    where: {
      OR: [
        // Convites aguardando você aceitar
        { opponentId: user.id, status: "PENDING" },
        // Partidas aceitas onde falta a sua jogada
        { opponentId: user.id, status: "ACTIVE", opponentDoneAt: null },
        { challengerId: user.id, status: "ACTIVE", challengerDoneAt: null },
      ],
    },
  });

  const admin = isUserAdmin(user);

  return (
    <>
      <AppMenuDrawer isAdmin={admin} pendingDuelsCount={pendingDuelsCount} />
      <div className="hidden md:block">
        <NavLinks isAdmin={admin} pendingDuelsCount={pendingDuelsCount} />
      </div>
    </>
  );
}

async function AuthenticatedMobileNavLinks() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null;

  const pendingDuelsCount = await prisma.duel.count({
    where: {
      OR: [
        { opponentId: user.id, status: "PENDING" },
        { opponentId: user.id, status: "ACTIVE", opponentDoneAt: null },
        { challengerId: user.id, status: "ACTIVE", challengerDoneAt: null },
      ],
    },
  });

  return <NavLinks isAdmin={isUserAdmin(user)} pendingDuelsCount={pendingDuelsCount} />;
}

function RightSkeleton() {
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-8 w-24 animate-pulse rounded-lg bg-elevated" />
      <div className="h-8 w-16 animate-pulse rounded-lg bg-elevated" />
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember text-[#100F0E] transition group-hover:bg-ember-hover">
              <Terminal className="h-4 w-4 stroke-[2.5]" />
            </div>
            <span className="hidden text-sm font-bold tracking-tight text-ink sm:inline sm:text-base">
              DevLearn
            </span>
          </Link>

          <Suspense fallback={<div className="h-8 w-36" aria-hidden="true" />}>
            <AuthenticatedNavControls />
          </Suspense>
        </div>

        <Suspense fallback={<RightSkeleton />}>
          <NavbarRightSection />
        </Suspense>
      </div>

      {/* Barra de navegação secundária limpa em telas mobile */}
      <div className="overflow-x-auto border-t border-line/70 px-3 py-1.5 md:hidden">
        <div className="mx-auto flex w-max items-center justify-center">
          <Suspense fallback={<div className="h-8 w-48" aria-hidden="true" />}>
            <AuthenticatedMobileNavLinks />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
