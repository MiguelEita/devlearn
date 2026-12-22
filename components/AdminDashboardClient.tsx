"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Ban,
  BookOpen,
  CheckCircle2,
  Eraser,
  Loader2,
  MessageSquare,
  MessagesSquare,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";

export interface AdminUserItem {
  id: string;
  name: string | null;
  username: string;
  email: string;
  role: "USER" | "ADMIN";
  isBanned: boolean;
  banReason: string | null;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  xp: number;
  streak: number;
  createdAt: string;
  postsCount: number;
  commentsCount: number;
}

export interface AdminPostItem {
  id: string;
  content: string;
  codeSnippet: string | null;
  language: string | null;
  createdAt: string;
  authorUsername: string;
  authorName: string | null;
  commentsCount: number;
}

export interface AdminCommentItem {
  id: string;
  content: string;
  createdAt: string;
  authorUsername: string;
  postExcerpt: string;
}

export interface AdminGroupItem {
  id: string;
  name: string;
  description: string | null;
  membersCount: number;
  createdAt: string;
}

export interface AdminAiTrackItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  lessonsCount: number;
}

interface AdminDashboardClientProps {
  adminId: string;
  users: AdminUserItem[];
  posts: AdminPostItem[];
  comments: AdminCommentItem[];
  groups: AdminGroupItem[];
  aiTracks: AdminAiTrackItem[];
}

function formatDatePtBr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function AdminDashboardClient({
  adminId,
  users,
  posts,
  comments,
  groups,
  aiTracks,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"users" | "posts" | "comments" | "groups" | "tracks">("users");
  const [query, setQuery] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const q = query.trim().toLowerCase();

  const filteredUsers = q
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.name?.toLowerCase().includes(q) ?? false)
      )
    : users;

  const filteredPosts = q
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.authorUsername.toLowerCase().includes(q) ||
          (p.codeSnippet?.toLowerCase().includes(q) ?? false)
      )
    : posts;

  const filteredComments = q
    ? comments.filter(
        (c) =>
          c.content.toLowerCase().includes(q) ||
          c.authorUsername.toLowerCase().includes(q) ||
          c.postExcerpt.toLowerCase().includes(q)
      )
    : comments;

  const filteredGroups = q
    ? groups.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          (g.description?.toLowerCase().includes(q) ?? false)
      )
    : groups;

  const filteredTracks = q
    ? aiTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      )
    : aiTracks;

  async function runModeration(
    action: string,
    targetId: string,
    options?: { confirmText?: string; reason?: string; role?: "USER" | "ADMIN" }
  ) {
    if (options?.confirmText && !window.confirm(options.confirmText)) {
      return;
    }

    const key = `${action}:${targetId}`;
    setBusyKey(key);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          targetId,
          reason: options?.reason,
          role: options?.role,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao executar moderação." });
        return;
      }

      setFeedback({ type: "success", message: data.message || "Ação concluída." });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Erro de conexão com o servidor." });
    } finally {
      setBusyKey(null);
    }
  }

  const bannedCount = users.filter((u) => u.isBanned).length;

  return (
    <div className="space-y-6">
      {/* Métricas Gerais de Moderação */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">Usuários</p>
          <p className="mt-1 font-mono text-xl font-bold text-ink">{users.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">Suspensos</p>
          <p className="mt-1 font-mono text-xl font-bold text-ember">{bannedCount}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">Posts</p>
          <p className="mt-1 font-mono text-xl font-bold text-sage">{posts.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
            Comentários
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-ochre">{comments.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">Grupos</p>
          <p className="mt-1 font-mono text-xl font-bold text-ink">{groups.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
            Trilhas IA
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-cobalt">{aiTracks.length}</p>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-sage/40 bg-sage/10 text-sage"
              : "border-ember/40 bg-ember/10 text-ember"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Abas + Busca */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
              tab === "users" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Users className="h-3.5 w-3.5 text-ember" />
            <span>Usuários ({users.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("posts")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
              tab === "posts" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <MessagesSquare className="h-3.5 w-3.5 text-sage" />
            <span>Posts ({posts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("comments")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
              tab === "comments" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-ochre" />
            <span>Comentários ({comments.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("groups")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
              tab === "groups" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Shield className="h-3.5 w-3.5 text-ink-muted" />
            <span>Grupos ({groups.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("tracks")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
              tab === "tracks" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-cobalt" />
            <span>Trilhas IA ({aiTracks.length})</span>
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar usuários, posts, grupos..."
            className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
          />
        </div>
      </div>

      {/* ABA: USUÁRIOS */}
      {tab === "users" && (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filteredUsers.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Nenhum usuário encontrado.</p>
          ) : (
            filteredUsers.map((u) => {
              const isSelf = u.id === adminId;
              return (
                <div
                  key={u.id}
                  className={`flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between ${
                    u.isBanned ? "bg-[#1B1312]" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={u.name}
                      username={u.username}
                      avatarUrl={u.avatarUrl}
                      avatarColor={u.avatarColor}
                      avatarIcon={u.avatarIcon}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/u/${u.username}`}
                          className="truncate text-sm font-bold text-ink hover:text-ember"
                        >
                          {u.name || u.username}
                        </Link>
                        {u.role === "ADMIN" && (
                          <span className="rounded border border-ochre/40 bg-ochre/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ochre">
                            ADMIN
                          </span>
                        )}
                        {u.isBanned && (
                          <span className="rounded border border-ember/50 bg-ember/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ember">
                            BANIDO
                          </span>
                        )}
                        {isSelf && (
                          <span className="font-mono text-[10px] text-ink-subtle">(você)</span>
                        )}
                      </div>
                      <p className="truncate font-mono text-xs text-ink-muted">
                        @{u.username} • {u.email}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-subtle">
                        {u.xp} XP • {u.postsCount} posts • {u.commentsCount} comentários •{" "}
                        {formatDatePtBr(u.createdAt)}
                      </p>
                      {u.isBanned && u.banReason && (
                        <p className="mt-1 text-[11px] text-ember">Motivo: {u.banReason}</p>
                      )}
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() =>
                          runModeration("SANITIZE_PROFILE", u.id, {
                            confirmText: `Limpar foto, bio e links sociais de @${u.username}?`,
                          })
                        }
                        title="Limpar bio, foto e redes sociais"
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                        <span>Limpar Perfil</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() =>
                          runModeration("SET_ROLE", u.id, {
                            role: u.role === "ADMIN" ? "USER" : "ADMIN",
                            confirmText:
                              u.role === "ADMIN"
                                ? `Remover permissão de ADMIN de @${u.username}?`
                                : `Promover @${u.username} para ADMIN?`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-medium text-ink-muted transition hover:border-ochre/40 hover:text-ochre"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>{u.role === "ADMIN" ? "Tornar User" : "Dar Admin"}</span>
                      </button>

                      {u.isBanned ? (
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => runModeration("UNBAN_USER", u.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-sage/40 bg-sage/10 px-2.5 py-1.5 text-[11px] font-semibold text-sage hover:bg-sage/20"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Desbanir</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => {
                            const reason = window.prompt(
                              `Motivo do banimento para @${u.username}:`,
                              "Conteúdo impróprio ou violação dos Termos de Uso"
                            );
                            if (reason === null) return;
                            void runModeration("BAN_USER", u.id, { reason });
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-ochre/40 bg-ochre/10 px-2.5 py-1.5 text-[11px] font-semibold text-ochre hover:bg-ochre/20"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Banir</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() =>
                          runModeration("DELETE_USER", u.id, {
                            confirmText: `ATENÇÃO: Excluir permanentemente a conta @${u.username} e todos os seus posts, comentários e dados?`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-ember/40 bg-ember/10 px-2.5 py-1.5 text-[11px] font-semibold text-ember hover:bg-ember/25"
                      >
                        {busyKey === `DELETE_USER:${u.id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>Excluir</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ABA: POSTS */}
      {tab === "posts" && (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filteredPosts.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Nenhum post encontrado.</p>
          ) : (
            filteredPosts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      href={`/u/${p.authorUsername}`}
                      className="font-mono font-bold text-ember hover:underline"
                    >
                      @{p.authorUsername}
                    </Link>
                    <span className="text-ink-subtle">•</span>
                    <span className="font-mono text-[11px] text-ink-subtle">
                      {formatDatePtBr(p.createdAt)}
                    </span>
                    <span className="text-ink-subtle">•</span>
                    <span className="text-[11px] text-ink-muted">
                      {p.commentsCount} comentários
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-sm text-ink">{p.content}</p>
                  {p.codeSnippet && (
                    <pre className="max-h-32 overflow-auto rounded-lg border border-line bg-canvas p-2.5 font-mono text-[11px] text-ink-muted">
                      {p.codeSnippet}
                    </pre>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() =>
                    runModeration("DELETE_POST", p.id, {
                      confirmText: `Excluir este post de @${p.authorUsername}?`,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ember/40 bg-ember/10 px-3 py-1.5 text-xs font-semibold text-ember hover:bg-ember/25"
                >
                  {busyKey === `DELETE_POST:${p.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>Excluir Post</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ABA: COMENTÁRIOS */}
      {tab === "comments" && (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filteredComments.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">
              Nenhum comentário encontrado.
            </p>
          ) : (
            filteredComments.map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      href={`/u/${c.authorUsername}`}
                      className="font-mono font-bold text-ochre hover:underline"
                    >
                      @{c.authorUsername}
                    </Link>
                    <span className="font-mono text-[11px] text-ink-subtle">
                      {formatDatePtBr(c.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-ink">{c.content}</p>
                  <p className="line-clamp-1 font-mono text-[11px] text-ink-subtle">
                    No post: &ldquo;{c.postExcerpt}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() =>
                    runModeration("DELETE_COMMENT", c.id, {
                      confirmText: `Excluir comentário de @${c.authorUsername}?`,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ember/40 bg-ember/10 px-3 py-1.5 text-xs font-semibold text-ember hover:bg-ember/25"
                >
                  {busyKey === `DELETE_COMMENT:${c.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>Excluir</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ABA: GRUPOS */}
      {tab === "groups" && (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filteredGroups.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Nenhum grupo encontrado.</p>
          ) : (
            filteredGroups.map((g) => (
              <div
                key={g.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{g.name}</p>
                  {g.description && (
                    <p className="mt-0.5 text-xs text-ink-muted">{g.description}</p>
                  )}
                  <p className="mt-1 font-mono text-[11px] text-ink-subtle">
                    {g.membersCount} membros • Criado em {formatDatePtBr(g.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() =>
                    runModeration("DELETE_GROUP", g.id, {
                      confirmText: `Excluir o grupo "${g.name}"?`,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ember/40 bg-ember/10 px-3 py-1.5 text-xs font-semibold text-ember hover:bg-ember/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir Grupo</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* ABA: TRILHAS IA */}
      {tab === "tracks" && (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filteredTracks.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">
              Nenhuma trilha gerada por IA encontrada.
            </p>
          ) : (
            filteredTracks.map((t) => (
              <div
                key={t.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{t.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{t.description}</p>
                  <p className="mt-1 font-mono text-[11px] text-ink-subtle">
                    {t.lessonsCount} lições • Criada em {formatDatePtBr(t.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() =>
                    runModeration("DELETE_TRACK", t.id, {
                      confirmText: `Excluir a trilha gerada "${t.title}"?`,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ember/40 bg-ember/10 px-3 py-1.5 text-xs font-semibold text-ember hover:bg-ember/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir Trilha</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
