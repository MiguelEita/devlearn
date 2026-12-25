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
            className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition sm:px-2.5 sm:text-[13px] ${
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
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold transition sm:px-2.5 sm:text-[13px] ${
            pathname.startsWith("/admin")
              ? "bg-ochre/20 text-ochre ring-1 ring-ochre/45"
              : "text-ochre/85 hover:bg-ochre/10 hover:text-ochre"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden lg:inline">Admin</span>
        </Link>
      )}
    </nav>
  );
}
