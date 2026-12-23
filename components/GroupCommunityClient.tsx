"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Code2,
  Flame,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Send,
  Trash2,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { UserAvatar } from "@/components/UserAvatar";
import { CommentActionsBar, PostLikeButton } from "@/components/PostReactionsBar";
import type {
  CommunityMemberUser,
  CommunityPostItem,
} from "@/components/CommunityFeedClient";

const LANGUAGES = ["javascript", "typescript", "python", "sql", "bash", "go", "rust"];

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

interface GroupCommunityClientProps {
  group: {
    id: string;
    name: string;
    description: string | null;
    membersCount: number;
    members: CommunityMemberUser[];
  };
  posts: CommunityPostItem[];
  directoryUsers: CommunityMemberUser[];
  currentUserId: string;
  currentUserName: string;
  isMember: boolean;
  isAdmin: boolean;
}

export function GroupCommunityClient({
  group,
  posts,
  directoryUsers,
  currentUserId,
  currentUserName,
  isMember,
  isAdmin,
}: GroupCommunityClientProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [creatingPost, setCreatingPost] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentLoading, setCommentLoading] = useState<Record<string, boolean>>({});
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const [membershipBusy, setMembershipBusy] = useState(false);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteBusy, setInviteBusy] = useState<string | null>(null);
  const [inviteFeedback, setInviteFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const canAccess = isMember || isAdmin;
  const memberIdSet = new Set(group.members.map((m) => m.id));
  const invitableUsers = directoryUsers.filter((u) => !memberIdSet.has(u.id));

  async function handleToggleMembership() {
    setMembershipBusy(true);
    try {
      const res = await fetch("/api/community/groups/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: group.id }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setMembershipBusy(false);
    }
  }

  async function handleCreatePost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (content.trim().length < 3) {
      setPostError("Escreva pelo menos 3 caracteres para publicar no grupo.");
      return;
    }

    setCreatingPost(true);
    setPostError(null);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupId: group.id,
          content: content.trim(),
          codeSnippet: showCodeEditor && codeSnippet.trim() ? codeSnippet : undefined,
          language: showCodeEditor && codeSnippet.trim() ? language : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setPostError(data.error || "Não foi possível publicar no grupo.");
        return;
      }
      setContent("");
      setCodeSnippet("");
      setShowCodeEditor(false);
      router.refresh();
    } catch {
      setPostError("Erro de conexão ao publicar.");
    } finally {
      setCreatingPost(false);
    }
  }

  async function handleAddComment(e: FormEvent<HTMLFormElement>, postId: string) {
    e.preventDefault();
    const draft = (commentDrafts[postId] ?? "").trim();
    if (draft.length < 2) return;

    setCommentLoading((prev) => ({ ...prev, [postId]: true }));
    try {
      const res = await fetch("/api/community/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, content: draft }),
      });
      if (res.ok) {
        setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
        router.refresh();
      }
    } finally {
      setCommentLoading((prev) => ({ ...prev, [postId]: false }));
    }
  }

  async function handleDeletePost(postId: string) {
    if (!window.confirm("Excluir esta publicação privada do grupo?")) return;
    setDeletingKey(`post:${postId}`);
    try {
      const res = await fetch("/api/community/posts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      if (res.ok) router.refresh();
    } finally {
      setDeletingKey(null);
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!window.confirm("Excluir este comentário?")) return;
    setDeletingKey(`comment:${commentId}`);
    try {
      const res = await fetch("/api/community/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId }),
      });
      if (res.ok) router.refresh();
    } finally {
      setDeletingKey(null);
    }
  }

  async function handleInvite(payload: { userId?: string; username?: string }) {
    const key = payload.userId ?? "form";
    setInviteBusy(key);
    setInviteFeedback(null);
    try {
      const res = await fetch("/api/community/groups/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: group.id, ...payload }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        member?: { username: string };
      };
      if (!res.ok) {
        setInviteFeedback({
          type: "error",
          message: data.error || "Não foi possível convidar.",
        });
        return;
      }
      setInviteUsername("");
      setInviteFeedback({
        type: "success",
        message: `@${data.member?.username ?? "dev"} agora tem acesso à comunidade do grupo!`,
      });
      router.refresh();
    } catch {
      setInviteFeedback({ type: "error", message: "Erro de conexão ao convidar." });
    } finally {
      setInviteBusy(null);
    }
  }

  // Gate de privacidade para não-membros
  if (!canAccess) {
    return (
      <div className="space-y-6">
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para Comunidade</span>
        </Link>

        <div className="mx-auto max-w-xl rounded-xl border border-line-active bg-surface p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ember/40 bg-ember/15 text-ember">
            <Lock className="h-5 w-5" />
          </div>
          <span className="inline-block rounded border border-line-active bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ochre">
            Comunidade Privada • {group.membersCount}{" "}
            {group.membersCount === 1 ? "membro" : "membros"}
          </span>
          <h1 className="text-2xl font-bold text-ink">{group.name}</h1>
          {group.description && (
            <p className="text-sm text-ink-muted">{group.description}</p>
          )}
          <p className="text-xs text-ink-subtle">
            As publicações, códigos e discussões deste grupo são privados e visíveis apenas para
            membros.
          </p>
          <div className="pt-2">
            <button
              type="button"
              disabled={membershipBusy}
              onClick={handleToggleMembership}
              className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
            >
              {membershipBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Users className="h-4 w-4" />
              )}
              <span>Entrar no Grupo para Acessar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho Privado do Grupo */}
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/community"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para Comunidade Geral</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded border border-sage/40 bg-sage/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-sage">
              <Lock className="h-3 w-3" />
              Comunidade Privada
            </span>
            <span className="font-mono text-xs text-ink-subtle">
              {group.membersCount} {group.membersCount === 1 ? "membro" : "membros"}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {group.name}
          </h1>
          {group.description && (
            <p className="max-w-2xl text-sm text-ink-muted">{group.description}</p>
          )}
        </div>

        {isMember && (
          <button
            type="button"
            disabled={membershipBusy}
            onClick={() => {
              if (!window.confirm(`Sair do grupo "${group.name}"?`)) return;
              void handleToggleMembership();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-muted transition hover:border-ember/50 hover:text-ember"
          >
            {membershipBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Sair do Grupo</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Coluna Principal: Feed Privado do Grupo */}
        <div className="space-y-5 lg:col-span-8">
          <form
            onSubmit={handleCreatePost}
            className="space-y-3 rounded-xl border border-line bg-surface p-5"
          >
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>
                Publicando no grupo privado como{" "}
                <strong className="text-ink">{currentUserName}</strong>
              </span>
              <span className="font-mono text-[10px] text-sage">Visível apenas para membros</span>
            </div>

            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Compartilhe uma dúvida, resumo ou código com ${group.name}...`}
              className="w-full resize-none rounded-lg border border-line-active bg-canvas p-3 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
            />

            {showCodeEditor && (
              <div className="space-y-2 rounded-lg border border-line bg-canvas p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-ink-muted">
                    Bloco de código (opcional)
                  </span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded border border-line-active bg-surface px-2 py-1 font-mono text-xs text-ink outline-none"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={5}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="Cole seu trecho de código aqui..."
                  className="w-full resize-y rounded border border-line bg-[#11100F] p-2.5 font-mono text-xs text-ink placeholder-ink-subtle outline-none"
                />
              </div>
            )}

            {postError && <p className="text-xs font-medium text-ember">{postError}</p>}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCodeEditor((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-line-active hover:text-ink"
              >
                <Code2 className="h-3.5 w-3.5 text-ember" />
                <span>{showCodeEditor ? "Remover código" : "Anexar código"}</span>
              </button>

              <button
                type="submit"
                disabled={creatingPost}
                className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {creatingPost ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Publicar no Grupo</span>
              </button>
            </div>
          </form>

          {posts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-active bg-surface p-10 text-center">
              <MessageSquare className="mx-auto mb-2 h-7 w-7 text-ink-subtle" />
              <p className="text-sm font-semibold text-ink">
                Nenhuma publicação neste grupo ainda
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Seja o primeiro a mandar um código, dúvida ou combinado de estudo para o grupo!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const isAuthor = post.author.id === currentUserId;
                const isCommenting = Boolean(commentLoading[post.id]);
                return (
                  <article
                    key={post.id}
                    className="space-y-4 rounded-xl border border-line bg-surface p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/u/${post.author.username}`}
                        className="group flex min-w-0 items-center gap-3"
                      >
                        <UserAvatar
                          name={post.author.name}
                          username={post.author.username}
                          avatarUrl={post.author.avatarUrl}
                          avatarColor={post.author.avatarColor}
                          avatarIcon={post.author.avatarIcon}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-ink group-hover:text-ember">
                              {post.author.name || post.author.username}
                            </span>
                            <span className="font-mono text-xs text-ink-subtle">
                              @{post.author.username}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-2.5 text-[11px] text-ink-muted">
                            <span className="inline-flex items-center gap-1 font-mono text-sage">
                              <Zap className="h-3 w-3" />
                              {post.author.xp} XP
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-ochre">
                              <Flame className="h-3 w-3" />
                              {post.author.streak}d
                            </span>
                            <span>• {formatDatePtBr(post.createdAt)}</span>
                          </div>
                        </div>
                      </Link>

                      {(isAuthor || isAdmin) && (
                        <button
                          type="button"
                          disabled={deletingKey === `post:${post.id}`}
                          onClick={() => handleDeletePost(post.id)}
                          title="Excluir publicação"
                          className="rounded-md p-1.5 text-ink-subtle hover:bg-ember/15 hover:text-ember"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                      {post.content}
                    </p>

                    {post.codeSnippet && (
                      <CodeBlock code={post.codeSnippet} language={post.language} />
                    )}

                    <div className="space-y-3 border-t border-line pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <PostLikeButton
                          postId={post.id}
                          initialCount={post.likesCount ?? 0}
                          initialLiked={Boolean(post.likedByMe)}
                        />
                        <span className="text-xs text-ink-muted">
                          {post.comments.length}{" "}
                          {post.comments.length === 1 ? "comentário" : "comentários"}
                        </span>
                      </div>

                      {post.comments.length > 0 && (
                        <div className="space-y-2">
                          {post.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className={`rounded-lg border px-3.5 py-2.5 ${
                                comment.isSolution
                                  ? "border-sage/50 bg-[#131B16]"
                                  : "border-line bg-canvas"
                              }`}
                            >
                              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <Link
                                  href={`/u/${comment.author.username}`}
                                  className="min-w-0 truncate font-semibold text-ink hover:text-ember"
                                >
                                  {comment.author.name || comment.author.username}{" "}
                                  <span className="font-mono font-normal text-ink-subtle">
                                    @{comment.author.username}
                                  </span>
                                </Link>
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] text-ink-subtle">
                                    {formatDatePtBr(comment.createdAt)}
                                  </span>
                                  {(comment.author.id === currentUserId || isAdmin) && (
                                    <button
                                      type="button"
                                      disabled={deletingKey === `comment:${comment.id}`}
                                      onClick={() => handleDeleteComment(comment.id)}
                                      className="text-ink-subtle hover:text-ember"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-ink-muted">{comment.content}</p>
                              <CommentActionsBar
                                commentId={comment.id}
                                initialLikesCount={comment.likesCount ?? 0}
                                initialLiked={Boolean(comment.likedByMe)}
                                initialIsSolution={Boolean(comment.isSolution)}
                                canMarkSolution={post.author.id === currentUserId || isAdmin}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => handleAddComment(e, post.id)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={commentDrafts[post.id] ?? ""}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Responder no grupo..."
                          className="flex-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder-ink-subtle outline-none focus:border-line-active"
                        />
                        <button
                          type="submit"
                          disabled={
                            isCommenting || (commentDrafts[post.id] ?? "").trim().length < 2
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-semibold text-ink hover:border-line-active disabled:opacity-45"
                        >
                          {isCommenting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          <span>Responder</span>
                        </button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar: Membros & Convites do Grupo */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Users className="h-4 w-4 text-ember" />
              <span>Membros ({group.members.length})</span>
            </h2>
            <div className="space-y-2">
              {group.members.map((m) => (
                <Link
                  key={m.id}
                  href={`/u/${m.username}`}
                  className="group flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2 transition hover:border-line-active"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      name={m.name}
                      username={m.username}
                      avatarUrl={m.avatarUrl}
                      avatarColor={m.avatarColor}
                      avatarIcon={m.avatarIcon}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink group-hover:text-ember">
                        {m.name || m.username}
                        {m.id === currentUserId && (
                          <span className="ml-1 font-normal text-ember">(você)</span>
                        )}
                      </p>
                      <p className="truncate font-mono text-[11px] text-ink-subtle">
                        <span className="text-sage">{m.weeklyXp} XP</span> • @{m.username}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {isMember && (
            <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <UserPlus className="h-4 w-4 text-sage" />
                <span>Convidar para o Grupo</span>
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inviteUsername.trim()) return;
                  void handleInvite({ username: inviteUsername.trim() });
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={inviteUsername}
                  onChange={(e) => setInviteUsername(e.target.value)}
                  placeholder="@username"
                  className="flex-1 rounded-lg border border-line-active bg-canvas px-3 py-1.5 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
                <button
                  type="submit"
                  disabled={inviteBusy !== null || !inviteUsername.trim()}
                  className="rounded-lg bg-ember px-3 py-1.5 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover disabled:opacity-50"
                >
                  Convidar
                </button>
              </form>

              {inviteFeedback && (
                <p
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    inviteFeedback.type === "success"
                      ? "border-sage/35 bg-sage/10 text-sage"
                      : "border-ember/35 bg-ember/10 text-ember"
                  }`}
                >
                  {inviteFeedback.message}
                </p>
              )}

              {invitableUsers.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                    Sugestões
                  </p>
                  {invitableUsers.slice(0, 5).map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">
                          {u.name || u.username}
                        </p>
                        <p className="truncate font-mono text-[10px] text-ink-subtle">
                          @{u.username}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={inviteBusy !== null}
                        onClick={() => handleInvite({ userId: u.id })}
                        className="shrink-0 rounded-md border border-line-active bg-elevated px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-ember hover:text-ember"
                      >
                        {inviteBusy === u.id ? "..." : "Convidar"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
