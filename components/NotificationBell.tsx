"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  CheckCheck,
  Loader2,
  MessageSquare,
  Swords,
  UserPlus,
  Users,
} from "lucide-react";

interface NotificationItem {
  id: string;
  type: "FOLLOW" | "COMMENT" | "DUEL_INVITE" | "DUEL_RESULT" | "GROUP_INVITE" | "PROMOTION";
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

function formatRelative(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "agora";
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}min`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function NotificationTypeIcon({ type }: { type: NotificationItem["type"] }) {
  switch (type) {
    case "FOLLOW":
      return <UserPlus className="h-3.5 w-3.5 text-sage" />;
    case "COMMENT":
      return <MessageSquare className="h-3.5 w-3.5 text-sky-400" />;
    case "DUEL_INVITE":
    case "DUEL_RESULT":
      return <Swords className="h-3.5 w-3.5 text-ember" />;
    case "GROUP_INVITE":
      return <Users className="h-3.5 w-3.5 text-violet-300" />;
    case "PROMOTION":
      return <Award className="h-3.5 w-3.5 text-ochre" />;
  }
}

export function NotificationBell({
  initialUnreadCount = 0,
}: {
  initialUnreadCount?: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [prevInitialUnread, setPrevInitialUnread] = useState(initialUnreadCount);
  if (prevInitialUnread !== initialUnreadCount) {
    setPrevInitialUnread(initialUnreadCount);
    setUnreadCount(initialUnreadCount);
  }
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    return () => {
      setOpen(false);
    };
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      const data = (await res.json()) as {
        unreadCount?: number;
        notifications?: NotificationItem[];
      };
      if (typeof data.unreadCount === "number") {
        setUnreadCount(data.unreadCount);
      }
      if (Array.isArray(data.notifications)) {
        setItems(data.notifications);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      void fetchNotifications();
    }
  }

  async function handleMarkAllRead() {
    if (markingAll || unreadCount === 0) return;
    const prevUnread = unreadCount;
    const prevItems = items;
    setMarkingAll(true);
    setUnreadCount(0);
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (!res.ok) {
        setUnreadCount(prevUnread);
        setItems(prevItems);
      }
    } catch {
      setUnreadCount(prevUnread);
      setItems(prevItems);
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleClickNotification(item: NotificationItem) {
    if (!item.read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      }).catch(() => {
        // Falha silenciosa em marcação de leitura
      });
    }
    setOpen(false);
    if (
      item.href &&
      item.href.startsWith("/") &&
      !item.href.startsWith("//") &&
      !item.href.includes("\\")
    ) {
      router.push(item.href);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notificações"
        title="Notificações"
        className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
          open
            ? "border-ember bg-elevated text-ink"
            : "border-line bg-surface text-ink-muted hover:border-line-active hover:text-ink"
        }`}
      >
        <Bell className="h-3.5 w-3.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ember px-1 font-mono text-[9px] font-extrabold text-[#100F0E]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-xl border border-line-active bg-surface shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:w-88">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5 text-ember" />
              <span className="text-xs font-bold text-ink">Notificações</span>
              {unreadCount > 0 && (
                <span className="rounded bg-ember/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ember">
                  {unreadCount} {unreadCount === 1 ? "nova" : "novas"}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted transition hover:text-ink"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Ler todas</span>
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin text-ember" />
                <span>Carregando avisos...</span>
              </div>
            ) : loadError && items.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-xs font-semibold text-ember">
                  Não foi possível carregar as notificações
                </p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-2 rounded-lg border border-line-active bg-elevated px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-hover"
                >
                  Tentar novamente
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-xs font-semibold text-ink">Tudo tranquilo por aqui</p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Quando alguém te seguir, comentar, convidar para grupo ou desafiar no X1,
                  aparece aqui.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-line">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleClickNotification(item)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-elevated/80 ${
                      item.read ? "opacity-75" : "bg-ember/[0.04]"
                    }`}
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas">
                      <NotificationTypeIcon type={item.type} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-ink">
                          {item.title}
                        </p>
                        <span className="shrink-0 font-mono text-[10px] text-ink-subtle">
                          {formatRelative(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                        {item.body}
                      </p>
                    </div>
                    {!item.read && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ember" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
