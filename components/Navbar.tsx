import { Suspense } from "react";
import Link from "next/link";
import { Flame, Heart, Terminal, Zap } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { NavLinks } from "@/components/NavLinks";
import { GlobalSearch } from "@/components/GlobalSearch";
import { UserAvatar } from "@/components/UserAvatar";
import { LogoutButton } from "@/components/LogoutButton";

async function NavbarRightSection() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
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

  const isLowLives = user.lives === 0;

  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      <GlobalSearch />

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
          className="flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-xs font-semibold text-ink"
        >
          <Zap className="h-3.5 w-3.5 text-sage" />
          <span>{user.xp}</span>
          <span className="hidden text-[11px] font-normal text-ink-subtle xl:inline">XP</span>
        </div>

        <div
          title={
            isLowLives
              ? "Sem vidas disponíveis! Recupere para continuar tentando desafios."
              : "Vidas restantes"
          }
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold ${
            isLowLives
              ? "border-ember/60 bg-ember/15 text-ember"
              : "border-line bg-surface text-ember"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isLowLives ? "" : "fill-ember/25"}`} />
          <span>
            {user.lives}/{user.maxLives}
          </span>
        </div>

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
            size="sm"
          />
          <span className="max-w-[84px] truncate text-xs font-medium text-ink">
            {user.name || user.username}
          </span>
        </Link>

        <LogoutButton />
      </div>
    </div>
  );
}

async function AuthenticatedNavLinks() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <NavLinks />;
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
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember text-[#100F0E] transition group-hover:bg-ember-hover">
              <Terminal className="h-4 w-4 stroke-[2.5]" />
            </div>
            <span className="text-sm font-bold tracking-tight text-ink sm:text-base">
              DevLearn
            </span>
          </Link>

          <Suspense fallback={null}>
            <AuthenticatedNavLinks />
          </Suspense>
        </div>

        <Suspense fallback={<RightSkeleton />}>
          <NavbarRightSection />
        </Suspense>
      </div>
    </header>
  );
}
