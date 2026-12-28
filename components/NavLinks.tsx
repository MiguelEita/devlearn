"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Gamepad2,
  Lightbulb,
  ShieldAlert,
  Swords,
  Trophy,
  User,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/office", label: "Escritório", icon: Gamepad2 },
  { href: "/", label: "Trilhas", icon: Compass },
  { href: "/duels", label: "X1", icon: Swords },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
  { href: "/community", label: "Comunidade", icon: Users },
  { href: "/suggestions", label: "Sugerir", icon: Lightbulb },
  { href: "/profile", label: "Perfil", icon: User },
];

export function NavLinks({
  isAdmin = false,
  pendingDuelsCount = 0,
}: {
  isAdmin?: boolean;
  pendingDuelsCount?: number;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === "/"
            ? pathname === "/" || pathname.startsWith("/lesson")
            : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            title={label}
            aria-label={label}
            className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              href === "/profile" ? "lg:hidden" : ""
            } ${
              isActive
                ? "bg-elevated text-ink ring-1 ring-line-active"
                : "text-ink-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-ember" : ""}`} />
            <span className={href === "/suggestions" ? "hidden xl:inline" : "hidden lg:inline"}>
              {label}
            </span>
            {href === "/duels" && pendingDuelsCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ember px-1 font-mono text-[10px] font-bold text-[#100F0E]">
                {pendingDuelsCount}
              </span>
            )}
          </Link>
        );
      })}

      {isAdmin && (
        <Link
          href="/admin"
          title="Painel Admin"
          aria-label="Painel Admin"
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
            pathname.startsWith("/admin")
              ? "border-ochre/60 bg-ochre/20 text-ochre"
              : "border-ochre/30 bg-ochre/10 text-ochre hover:border-ochre/60 hover:bg-ochre/20"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden lg:inline">Admin</span>
        </Link>
      )}
    </nav>
  );
}
