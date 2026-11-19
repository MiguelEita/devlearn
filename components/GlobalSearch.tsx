"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  Loader2,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";

interface SearchUser {
  id: string;
  name: string | null;
  username: string;
  title: string;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  weeklyXp: number;
  isCurrentUser: boolean;
  isFriend: boolean;
}

interface SearchGroup {
  id: string;
  name: string;
  description: string | null;
  membersCount: number;
}

interface SearchTrack {
  id: string;
  title: string;
  description: string;
  isAiGenerated: boolean;
  firstLessonId: string | null;
}

interface SearchPayload {
  users: SearchUser[];
  groups: SearchGroup[];
  tracks: SearchTrack[];
}

export function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchPayload>({
    users: [],
    groups: [],
    tracks: [],
  });
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 20);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok && active) {
          const data = (await res.json()) as SearchPayload;
          setResults(data);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query]);

  async function handleToggleFriend(user: SearchUser) {
    setBusyUserId(user.id);
    try {
      const res = await fetch("/api/friends", {
        method: user.isFriend ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: user.id }),
      });
      if (res.ok) {
        setResults((prev) => ({
          ...prev,
          users: prev.users.map((u) =>
            u.id === user.id ? { ...u, isFriend: !u.isFriend } : u
          ),
        }));
        router.refresh();
      }
    } finally {
      setBusyUserId(null);
    }
  }

  const hasAnyResult =
    results.users.length > 0 ||
    results.groups.length > 0 ||
    results.tracks.length > 0;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-subtle" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder="Buscar pessoas, grupos..."
          aria-label="Pesquisar pessoas, grupos e trilhas"
          className="h-9 w-36 rounded-lg border border-line bg-surface pl-8 pr-8 text-xs text-ink placeholder-ink-subtle outline-none transition focus:w-52 focus:border-line-active focus:bg-elevated sm:w-48 sm:focus:w-64"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Limpar busca"
            className="absolute right-2.5 text-ink-subtle hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 hidden rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle md:inline">
            ⌘K
          </kbd>
        )}
      </div>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-[min(92vw,420px)] overflow-hidden rounded-xl border border-line-active bg-surface shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2 text-[11px] font-medium text-ink-subtle">
            <span>
              {query.trim()
                ? `Resultados para "${query.trim()}"`
                : "Pessoas, grupos e trilhas em destaque"}
            </span>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-ember" />}
          </div>

          <div className="max-h-[70vh] divide-y divide-line overflow-y-auto">
            {!loading && !hasAnyResult && (
              <div className="p-6 text-center text-xs text-ink-muted">
                Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
              </div>
            )}

            {results.users.length > 0 && (
              <div className="p-2.5">
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Pessoas ({results.users.length})
                </p>
                <div className="space-y-1">
                  {results.users.map((user) => {
                    const isBusy = busyUserId === user.id;
                    return (
                      <div
                        key={user.id}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-elevated"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <UserAvatar
                            name={user.name}
                            username={user.username}
                            avatarUrl={user.avatarUrl}
                            avatarColor={user.avatarColor}
                            avatarIcon={user.avatarIcon}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">
                              {user.name || user.username}{" "}
                              {user.isCurrentUser && (
                                <span className="font-normal text-ink-subtle">(você)</span>
                              )}
                            </p>
                            <p className="truncate font-mono text-[11px] text-ink-muted">
                              @{user.username} • {user.weeklyXp} XP/sem
                            </p>
                          </div>
                        </div>

                        {!user.isCurrentUser && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleFriend(user)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                              user.isFriend
                                ? "border-sage/35 bg-sage/10 text-sage hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
                                : "border-line-active bg-elevated text-ink hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : user.isFriend ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Amigo</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-3 w-3" />
                                <span>Adicionar</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {results.groups.length > 0 && (
              <div className="p-2.5">
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Grupos de Estudo ({results.groups.length})
                </p>
                <div className="space-y-1">
                  {results.groups.map((group) => (
                    <Link
                      key={group.id}
                      href={`/community?group=${group.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-elevated"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-ochre">
                          <Users className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {group.name}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {group.membersCount}{" "}
                            {group.membersCount === 1 ? "membro" : "membros"}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-ink-subtle">Ver grupo</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.tracks.length > 0 && (
              <div className="p-2.5">
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Trilhas ({results.tracks.length})
                </p>
                <div className="space-y-1">
                  {results.tracks.map((track) => (
                    <Link
                      key={track.id}
                      href={track.firstLessonId ? `/lesson/${track.firstLessonId}` : "/"}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-elevated"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-sage">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {track.title}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {track.description}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
