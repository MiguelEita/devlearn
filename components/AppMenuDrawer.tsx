"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Code2,
  Compass,
  Gamepad2,
  Lightbulb,
  Menu,
  RotateCcw,
  ShieldAlert,
  ShoppingBag,
  Swords,
  Terminal,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";
import { DISCORD_INVITE_URL } from "@/lib/site-config";
import { DiscordLogo } from "@/components/DiscordIcon";

interface AppMenuDrawerProps {
  isAdmin?: boolean;
  pendingDuelsCount?: number;
}

export function AppMenuDrawer({
  isAdmin = false,
  pendingDuelsCount = 0,
}: AppMenuDrawerProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Fecha automaticamente ao trocar de página
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    if (open) setOpen(false);
  }

  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const sections = [
    {
      title: "Aprender & Praticar",
      items: [
        {
          href: "/",
          label: "Trilhas de Estudo",
          desc: "Lições didáticas e 5 atividades práticas",
          icon: Compass,
          accent: "text-ember",
        },
        {
          href: "/office",
          label: "Escritório 2D",
          desc: "Resolva chamados reais na sua mesa",
          icon: Gamepad2,
          accent: "text-sage",
        },
        {
          href: "/playground",
          label: "Playground de Código",
          desc: "Execute JavaScript e Python no navegador",
          icon: Code2,
          accent: "text-ochre",
        },
        {
          href: "/review",
          label: "Caderno de Erros",
          desc: "Revise questões erradas para fixar",
          icon: RotateCcw,
          accent: "text-ember",
        },
      ],
    },
    {
      title: "Competir & Comunidade",
      items: [
        {
          href: "/duels",
          label: "Arena X1",
          desc: "Desafie amigos — mais pontos em menos tempo",
          icon: Swords,
          accent: "text-ember",
          badge: pendingDuelsCount > 0 ? pendingDuelsCount : undefined,
        },
        {
          href: "/leaderboard",
          label: "Ranking Semanal",
          desc: "Ligas semanais e competição com amigos",
          icon: Trophy,
          accent: "text-ochre",
        },
        {
          href: "/community",
          label: "Comunidade & Grupos",
          desc: "Feed de código, dúvidas e grupos privados",
          icon: Users,
          accent: "text-sage",
        },
      ],
    },
    {
      title: "Personalizar & Extras",
      items: [
        {
          href: "/shop",
          label: "Loja Dev",
          desc: "Itens 2D da mesa, Títulos, Molduras e Freezes",
          icon: ShoppingBag,
          accent: "text-ochre",
        },
        {
          href: "/suggestions",
          label: "Sugerir Nova Trilha",
          desc: "Vote e peça novas linguagens e módulos",
          icon: Lightbulb,
          accent: "text-ochre",
        },
        {
          href: "/profile",
          label: "Meu Perfil & Escritório",
          desc: "Avatar, escritório 2D, conquistas e certificados",
          icon: User,
          accent: "text-ink",
        },
      ],
    },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menu de navegação"
        title="Menu completo"
        className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition hover:border-line-active hover:bg-elevated hover:text-ink"
      >
        <Menu className="h-4 w-4" />
        {pendingDuelsCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ember font-mono text-[9px] font-bold text-[#100F0E] md:hidden">
            {pendingDuelsCount}
          </span>
        )}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex bg-black/75 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Menu do DevLearn"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <aside className="flex h-full w-full max-w-xs flex-col border-r border-line-active bg-[#131211] shadow-2xl">
              {/* Cabeçalho do Menu */}
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember text-[#100F0E]">
                    <Terminal className="h-4 w-4 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-none text-ink">DevLearn</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-subtle">
                      Menu de Navegação
                    </p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar menu"
                  className="rounded-lg p-1.5 text-ink-muted transition hover:bg-elevated hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Lista organizada de opções */}
              <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {sections.map((section) => (
                  <div key={section.title} className="space-y-1">
                    <p className="px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                      {section.title}
                    </p>
                    {section.items.map(({ href, label, desc, icon: Icon, accent, badge }) => {
                      const isActive =
                        href === "/"
                          ? pathname === "/" || pathname.startsWith("/lesson")
                          : pathname.startsWith(href);
                      return (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setOpen(false)}
                          className={`flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition ${
                            isActive
                              ? "bg-elevated ring-1 ring-line-active"
                              : "hover:bg-surface"
                          }`}
                        >
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas">
                            <Icon className={`h-3.5 w-3.5 ${accent}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-ink">
                                {label}
                              </span>
                              {badge !== undefined && (
                                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ember px-1.5 font-mono text-[10px] font-bold text-[#100F0E]">
                                  {badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-ink-subtle">
                              {desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ))}

                {/* Discord + Admin */}
                <div className="space-y-1.5 border-t border-line pt-4">
                  <a
                    href={DISCORD_INVITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 px-3 py-2.5 text-xs font-semibold text-[#A5AEFF] transition hover:bg-[#5865F2]/20"
                  >
                    <DiscordLogo className="h-4 w-4 shrink-0" />
                    <div>
                      <p>Discord da Comunidade</p>
                      <p className="text-[10px] font-normal text-ink-muted">
                        Salas de estudo e bate-papo
                      </p>
                    </div>
                  </a>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-ochre/35 bg-ochre/10 px-3 py-2.5 text-xs font-semibold text-ochre transition hover:bg-ochre/20"
                    >
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <div>
                        <p>Painel Admin</p>
                        <p className="text-[10px] font-normal text-ink-muted">
                          Moderação de contas, posts e grupos
                        </p>
                      </div>
                    </Link>
                  )}
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
