"use client";

import Link from "next/link";
import { Briefcase, Gamepad2, ShoppingBag, Sparkles } from "lucide-react";
import { PixelOfficeProps, PixelPlayerDesk } from "@/components/PixelSprites";
import { CareerBadge } from "@/components/CareerBadge";
import { SHOP_ITEMS } from "@/lib/shop-catalog";
import { getCareerRank } from "@/lib/office-tickets";

const COLOR_HEX_MAP: Record<string, string> = {
  ember: "#E05A47",
  emerald: "#5CB88A",
  amber: "#D9A05B",
  sky: "#6C9EF8",
  violet: "#A78BFA",
  rose: "#D96B83",
  cyan: "#8FA6AD",
};

interface ProfileOfficeShowcaseProps {
  ownerName: string;
  avatarColor: string;
  deskItems: string[];
  completedTickets: number;
  isOwnProfile: boolean;
}

export function ProfileOfficeShowcase({
  ownerName,
  avatarColor,
  deskItems,
  completedTickets,
  isOwnProfile,
}: ProfileOfficeShowcaseProps) {
  const shirtHex = COLOR_HEX_MAP[avatarColor] ?? "#5CB88A";
  const career = getCareerRank(completedTickets);

  const equippedLabels = deskItems
    .map((key) => SHOP_ITEMS.find((i) => i.category === "desk" && i.visualKey === key))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="grid grid-cols-1 items-center gap-5 p-5 md:grid-cols-12">
        {/* Cena Pixel Art 2D do Escritório do Dev */}
        <div className="relative flex h-44 items-end justify-between overflow-hidden rounded-xl border border-line bg-[#100F0E] px-5 pb-3 md:col-span-5">
          {/* Grade do chão */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 border-t border-line"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />

          {/* Placa de estúdio */}
          <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-md border border-line-active bg-surface/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-ink-muted">
            <Gamepad2 className="h-3 w-3 text-ember" />
            <span>MESA DE {ownerName.split(" ")[0].toUpperCase()}</span>
          </div>

          <div className="relative z-10 flex items-end gap-1 opacity-85">
            <PixelOfficeProps />
          </div>

          <div className="relative z-10">
            <PixelPlayerDesk
              shirtColor={shirtHex}
              size={112}
              deskItems={deskItems}
            />
          </div>
        </div>

        {/* Informações do Setup + Itens Equipados */}
        <div className="space-y-3 md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ember">
                <Briefcase className="h-3.5 w-3.5" />
                Escritório 2D
              </span>
              <CareerBadge completedTickets={completedTickets} />
            </div>
            <span className="font-mono text-xs text-ink-subtle">
              {completedTickets} {completedTickets === 1 ? "chamado entregue" : "chamados entregues"}
            </span>
          </div>

          <div>
            <h2 className="text-base font-bold text-ink">
              {isOwnProfile ? "Seu Setup no DevLearn Studio" : `Setup de ${ownerName}`}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Cargo atual: <strong className="text-ink">{career.role}</strong>
              {equippedLabels.length > 0
                ? ` • ${equippedLabels.length} ${equippedLabels.length === 1 ? "item equipado" : "itens equipados"} na mesa.`
                : " • Setup padrão (sem itens extras equipados ainda)."}
            </p>
          </div>

          {/* Lista de Itens Pixel Art equipados */}
          <div className="flex flex-wrap gap-1.5">
            {equippedLabels.length > 0 ? (
              equippedLabels.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 rounded-md border border-ochre/35 bg-ochre/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-ochre"
                >
                  <Sparkles className="h-3 w-3" />
                  {item.name}
                </span>
              ))
            ) : (
              <span className="rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-subtle">
                {isOwnProfile
                  ? "Desbloqueie itens pixel art (Gatinho, Monitor Duplo, Teclado RGB...) na Loja Dev!"
                  : "Este dev ainda está usando o setup clássico de estagiário."}
              </span>
            )}
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-lg bg-ochre px-3.5 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Personalizar na Loja Dev</span>
              </Link>
              <Link
                href="/office"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-elevated px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ember hover:text-ember"
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>Abrir Escritório 2D</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
