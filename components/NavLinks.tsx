"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Gamepad2, Trophy, User, Users } from "lucide-react";

const NAV_ITEMS = [
  { href: "/office", label: "Escritório", icon: Gamepad2 },
  { href: "/", label: "Trilhas", icon: Compass },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
  { href: "/community", label: "Comunidade", icon: Users },
  { href: "/profile", label: "Perfil", icon: User },
];

export function NavLinks() {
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
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition sm:px-2.5 sm:text-[13px] ${
              isActive
                ? "bg-elevated text-ink ring-1 ring-line-active"
                : "text-ink-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${isActive ? "text-ember" : ""}`} />
            <span className="hidden lg:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
