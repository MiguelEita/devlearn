"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  Coins,
  Eye,
  Gamepad2,
  Heart,
  Loader2,
  RotateCcw,
  Shield,
  ShoppingBag,
  Sparkles,
  Snowflake,
} from "lucide-react";
import { SHOP_ITEMS, type ShopItem, type ShopItemCategory } from "@/lib/shop-catalog";
import { PixelPlayerDesk } from "@/components/PixelSprites";
import { UserAvatar } from "@/components/UserAvatar";

interface ShopClientProps {
  user: {
    name: string | null;
    username: string;
    avatarUrl: string | null;
    avatarColor: string;
    avatarIcon: string;
    shirtColorHex: string;
    coins: number;
    streakFreezes: number;
    lives: number;
    maxLives: number;
    equippedFrame: string | null;
    equippedTitle: string;
    equippedDeskItems: string[];
  };
  ownedItemIds: string[];
}

export function ShopClient({ user, ownedItemIds: initialOwned }: ShopClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<ShopItemCategory>("desk");
  const [coins, setCoins] = useState(user.coins);
  const [streakFreezes, setStreakFreezes] = useState(user.streakFreezes);
  const [lives, setLives] = useState(user.lives);
  const [equippedFrame, setEquippedFrame] = useState<string | null>(user.equippedFrame);
  const [equippedTitle, setEquippedTitle] = useState<string>(user.equippedTitle);
  const [equippedDeskItems, setEquippedDeskItems] = useState<string[]>(
    user.equippedDeskItems
  );
  const [ownedIds, setOwnedIds] = useState<Set<string>>(() => new Set(initialOwned));
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const visibleItems = SHOP_ITEMS.filter((i) => i.category === tab);

  // Calcula o estado exibido na prévia ao vivo (mesclando o item clicado na vitrine!)
  const previewDeskItems =
    previewItem?.category === "desk" && previewItem.visualKey
      ? Array.from(new Set([...equippedDeskItems, previewItem.visualKey]))
      : equippedDeskItems;

  const previewFrame =
    previewItem?.category === "frame" && previewItem.visualKey
      ? previewItem.visualKey
      : equippedFrame;

  const previewTitle =
    previewItem?.category === "title" && previewItem.titleLabel
      ? previewItem.titleLabel
      : equippedTitle;

  async function handleBuy(item: ShopItem) {
    if (busyId) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "BUY", itemId: item.id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        purchased?: boolean;
        coins?: number;
        streakFreezes?: number;
        lives?: number;
        equippedFrame?: string | null;
        equippedTitle?: string;
        equippedDeskItems?: string[];
        error?: string;
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Não foi possível comprar." });
        return;
      }
      if (typeof data.coins === "number") setCoins(data.coins);
      if (typeof data.streakFreezes === "number") setStreakFreezes(data.streakFreezes);
      if (typeof data.lives === "number") setLives(data.lives);
      if (data.equippedFrame !== undefined) setEquippedFrame(data.equippedFrame);
      if (typeof data.equippedTitle === "string") setEquippedTitle(data.equippedTitle);
      if (Array.isArray(data.equippedDeskItems)) {
        setEquippedDeskItems(data.equippedDeskItems);
      }
      if (item.category !== "consumable") {
        setOwnedIds((prev) => new Set(prev).add(item.id));
      }
      setFeedback({
        type: "success",
        message: `${item.name} adquirido com sucesso!`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão ao processar compra." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleDesk(item: ShopItem) {
    if (!item.visualKey || busyId) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TOGGLE_DESK_ITEM", deskKey: item.visualKey }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        equippedDeskItems?: string[];
        error?: string;
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao equipar item." });
        return;
      }
      if (Array.isArray(data.equippedDeskItems)) {
        setEquippedDeskItems(data.equippedDeskItems);
      }
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão ao atualizar mesa 2D." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleEquipFrame(frameKey: string | null, itemId: string) {
    if (busyId) return;
    setBusyId(itemId);
    setFeedback(null);
    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "EQUIP_FRAME", frameKey }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        equippedFrame?: string | null;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao equipar moldura." });
        return;
      }
      setEquippedFrame(data.equippedFrame ?? null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão ao atualizar moldura." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleEquipTitle(titleItemId: string | null, itemId: string) {
    if (busyId) return;
    setBusyId(itemId);
    setFeedback(null);
    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "EQUIP_TITLE", titleItemId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        equippedTitle?: string;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao equipar título." });
        return;
      }
      if (typeof data.equippedTitle === "string") {
        setEquippedTitle(data.equippedTitle);
      }
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão ao atualizar título." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Preview ao Vivo da Mesa 2D e Avatar */}
      <section className="overflow-hidden rounded-xl border border-line-active bg-[#141312] p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-ochre/40 bg-ochre/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ochre">
                <ShoppingBag className="h-3.5 w-3.5" />
                LOJA DEV
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-ochre/40 bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-ochre">
                <Coins className="h-3.5 w-3.5" />
                {coins} DevCoins
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-sky-300">
                <Snowflake className="h-3.5 w-3.5" />
                {streakFreezes}/3 Freezes
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-ember/35 bg-ember/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-ember">
                <Heart className="h-3.5 w-3.5" />
                {lives}/{user.maxLives}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Personalize sua mesa 2D, proteja sua ofensiva e destaque seu perfil.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Ganhe <strong className="text-ochre">DevCoins</strong> concluindo lições (+15),
              entregando chamados no Escritório (+30 a +60), resgatando Missões Diárias (+20),
              acertando o Bug do Dia (+25) e vencendo X1 (+30).
            </p>
          </div>

          {/* Preview ao Vivo (interativa — clique em qualquer item abaixo para testar!) */}
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-[#100F0E] p-5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ochre">
                <Eye className="h-3 w-3" />
                {previewItem ? `Testando: ${previewItem.name}` : "Prévia do seu Setup"}
              </span>
              {previewItem ? (
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-muted transition hover:border-ember hover:text-ink"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>Meu setup</span>
                </button>
              ) : (
                <span className="font-mono text-[10px] text-ink-subtle">
                  Clique num item para testar
                </span>
              )}
            </div>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <div className="flex flex-col items-center gap-2">
                <PixelPlayerDesk
                  shirtColor={user.shirtColorHex}
                  size={120}
                  deskItems={previewDeskItems}
                />
                <Link
                  href="/office"
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-ember hover:underline"
                >
                  <Gamepad2 className="h-3 w-3" />
                  Ver no Escritório 2D →
                </Link>
              </div>
              <div className="h-px w-full bg-line sm:h-24 sm:w-px" />
              <div className="flex flex-col items-center gap-2">
                <UserAvatar
                  name={user.name}
                  username={user.username}
                  avatarUrl={user.avatarUrl}
                  avatarColor={user.avatarColor}
                  avatarIcon={user.avatarIcon}
                  avatarFrame={previewFrame}
                  size="xl"
                />
                <span className="font-mono text-[10px] text-ink-subtle">
                  {previewFrame ? `Moldura: ${previewFrame}` : "Sem moldura"}
                </span>
                <span className="rounded-md border border-ochre/40 bg-ochre/10 px-2 py-0.5 font-mono text-[10px] font-bold text-ochre">
                  {previewTitle}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-sage/40 bg-sage/10 text-sage"
              : "border-ember/40 bg-ember/10 text-ember"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Abas */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1 text-xs font-semibold">
        {(
          [
            { id: "desk", label: "Mesa 2D Pixel Art", icon: Gamepad2 },
            { id: "title", label: "Títulos", icon: Award },
            { id: "frame", label: "Molduras de Avatar", icon: Sparkles },
            { id: "consumable", label: "Ofensiva & Vidas", icon: Shield },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
              tab === id ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon className="h-3.5 w-3.5 text-ochre" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Vitrine */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const isOwned = ownedIds.has(item.id);
          const isEquippedDesk =
            item.category === "desk" &&
            Boolean(item.visualKey && equippedDeskItems.includes(item.visualKey));
          const isEquippedFrame =
            item.category === "frame" &&
            Boolean(item.visualKey && equippedFrame === item.visualKey);
          const isEquippedTitle =
            item.category === "title" &&
            Boolean(item.titleLabel && equippedTitle === item.titleLabel);
          const isPreviewable = item.category !== "consumable";
          const isPreviewing = previewItem?.id === item.id;
          const canAfford = coins >= item.price;
          const isBusy = busyId === item.id;

          return (
            <div
              key={item.id}
              onClick={() => {
                if (!isPreviewable) return;
                setPreviewItem((prev) => (prev?.id === item.id ? null : item));
              }}
              className={`flex flex-col justify-between gap-4 rounded-xl border p-5 transition ${
                isPreviewable ? "cursor-pointer" : ""
              } ${
                isPreviewing
                  ? "border-ochre bg-[#1B1711] ring-1 ring-ochre/50"
                  : isEquippedDesk || isEquippedFrame || isEquippedTitle
                    ? "border-sage/45 bg-[#131915]"
                    : "border-line bg-surface hover:border-line-active"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-ochre/35 bg-ochre/10 px-2 py-0.5 font-mono text-xs font-bold text-ochre">
                    <Coins className="h-3 w-3" />
                    {item.price}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isPreviewable && (
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          isPreviewing
                            ? "bg-ochre text-[#100F0E]"
                            : "bg-canvas text-ink-subtle"
                        }`}
                      >
                        <Eye className="h-2.5 w-2.5" />
                        {isPreviewing ? "Em prévia" : "Testar"}
                      </span>
                    )}
                    {item.badge && (
                      <span className="rounded bg-elevated px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink-muted">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-sm font-bold text-ink">{item.name}</h2>
                <p className="text-xs leading-relaxed text-ink-muted">{item.description}</p>
              </div>

              <div onClick={(e) => e.stopPropagation()}>
                {item.category === "consumable" ? (
                  <button
                    type="button"
                    disabled={!canAfford || busyId !== null}
                    onClick={() => handleBuy(item)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ochre px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110 disabled:opacity-45"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Coins className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {canAfford ? `Comprar (${item.price} coins)` : `Faltam ${item.price - coins} coins`}
                    </span>
                  </button>
                ) : isOwned ? (
                  item.category === "desk" ? (
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => handleToggleDesk(item)}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                        isEquippedDesk
                          ? "border border-sage/45 bg-sage/15 text-sage hover:bg-sage/25"
                          : "border border-line-active bg-elevated text-ink hover:bg-hover"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isEquippedDesk ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : null}
                      <span>{isEquippedDesk ? "Na sua mesa 2D (Remover)" : "Colocar na Mesa 2D"}</span>
                    </button>
                  ) : item.category === "title" ? (
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        handleEquipTitle(isEquippedTitle ? null : item.id, item.id)
                      }
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                        isEquippedTitle
                          ? "border border-sage/45 bg-sage/15 text-sage hover:bg-sage/25"
                          : "border border-line-active bg-elevated text-ink hover:bg-hover"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isEquippedTitle ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Award className="h-3.5 w-3.5 text-ochre" />
                      )}
                      <span>{isEquippedTitle ? "Título Equipado (Remover)" : "Equipar Título"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        handleEquipFrame(isEquippedFrame ? null : item.visualKey ?? null, item.id)
                      }
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
                        isEquippedFrame
                          ? "border border-sage/45 bg-sage/15 text-sage hover:bg-sage/25"
                          : "border border-line-active bg-elevated text-ink hover:bg-hover"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isEquippedFrame ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : null}
                      <span>{isEquippedFrame ? "Equipada (Remover)" : "Equipar Moldura"}</span>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford || busyId !== null}
                    onClick={() => handleBuy(item)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-45"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Coins className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {canAfford ? `Desbloquear (${item.price} coins)` : `Faltam ${item.price - coins} coins`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
