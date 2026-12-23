"use client";

import { useEffect, useLayoutEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Code2,
  Flame,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { UserAvatar } from "@/components/UserAvatar";
import { CommentActionsBar, PostLikeButton } from "@/components/PostReactionsBar";

export interface CommunityMemberUser {
  id: string;
  name: string | null;
  username: string;
  title: string;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  weeklyXp: number;
  streak: number;
}

export interface CommunityCommentItem {
  id: string;
  content: string;
  createdAt: string;
  isSolution?: boolean;
  likesCount?: number;
  likedByMe?: boolean;
  author: {
    id: string;
    name: string | null;
    username: string;
  };
}

export interface CommunityPostItem {
  id: string;
  content: string;
  codeSnippet: string | null;
  language: string | null;
  createdAt: string;
  likesCount?: number;
  likedByMe?: boolean;
  author: {
    id: string;
    name: string | null;
    username: string;
    avatarUrl?: string | null;
    avatarColor?: string | null;
    avatarIcon?: string | null;
    equippedFrame?: string | null;
    xp: number;
    streak: number;
  };
  comments: CommunityCommentItem[];
}

export interface CommunityGroupItem {
  id: string;
  name: string;
  description: string | null;
  membersCount: number;
  isMember: boolean;
  members: CommunityMemberUser[];
}

interface CommunityFeedClientProps {
  posts: CommunityPostItem[];
  groups: CommunityGroupItem[];
  directoryUsers: CommunityMemberUser[];
  currentUserId: string;
  currentUserName: string;
  isAdmin?: boolean;
  initialFriendIds: string[];
  initialOpenGroupId: string | null;
}

const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "sql",
  "bash",
  "go",
  "rust",
];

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

export function CommunityFeedClient({
  posts,
  groups,
  directoryUsers,
  currentUserId,
  currentUserName,
  isAdmin = false,
  initialFriendIds,
  initialOpenGroupId,
}: CommunityFeedClientProps) {
  const router = useRouter();
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  // Busca na comunidade (posts e grupos)
  const [searchQuery, setSearchQuery] = useState("");

  // Novo post
  const [content, setContent] = useState("");
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [creatingPost, setCreatingPost] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  // Comentários por postId
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentLoading, setCommentLoading] = useState<Record<string, boolean>>({});
  const [groupLoading, setGroupLoading] = useState<Record<string, boolean>>({});

  // Modal Criar Grupo
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [selectedInitialInvites, setSelectedInitialInvites] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [createGroupError, setCreateGroupError] = useState<string | null>(null);

  // Modal Detalhes / Membros / Convite do Grupo
  const [activeGroupId, setActiveGroupId] = useState<string | null>(initialOpenGroupId);

  useEffect(() => {
    if (!createGroupOpen && !activeGroupId) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (createGroupOpen && !creatingGroup) setCreateGroupOpen(false);
        else if (activeGroupId) setActiveGroupId(null);
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [createGroupOpen, creatingGroup, activeGroupId]);
  const [inviteSearch, setInviteSearch] = useState("");
  const [inviteBusyUserId, setInviteBusyUserId] = useState<string | null>(null);
  const [inviteFeedback, setInviteFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Estado local de amizades para feedback imediato
  const [friendIds, setFriendIds] = useState<Set<string>>(() => new Set(initialFriendIds));
  const [friendBusyId, setFriendBusyId] = useState<string | null>(null);

  // Sincroniza ?group=<id> da busca global e lista de amigos vinda do servidor
  const [prevOpenGroupId, setPrevOpenGroupId] = useState<string | null>(initialOpenGroupId);
  if (prevOpenGroupId !== initialOpenGroupId) {
    setPrevOpenGroupId(initialOpenGroupId);
    if (initialOpenGroupId) {
      setActiveGroupId(initialOpenGroupId);
    }
  }

  const friendIdsPropKey = [...initialFriendIds].sort().join(",");
  const [prevFriendIdsKey, setPrevFriendIdsKey] = useState(friendIdsPropKey);
  if (prevFriendIdsKey !== friendIdsPropKey) {
    setPrevFriendIdsKey(friendIdsPropKey);
    setFriendIds(new Set(initialFriendIds));
  }

  // Fecha modais caso a rota seja ocultada pelo <Activity> do Next.js 16
  useLayoutEffect(() => {
    return () => {
      setCreateGroupOpen(false);
      setActiveGroupId(null);
      setInviteFeedback(null);
    };
  }, []);

  function closeGroupModal() {
    setActiveGroupId(null);
    setInviteFeedback(null);
    if (initialOpenGroupId) {
      router.replace("/community", { scroll: false });
    }
  }

  const activeGroup = activeGroupId
    ? groups.find((g) => g.id === activeGroupId) ?? null
    : null;

  const q = searchQuery.trim().toLowerCase();
  const filteredPosts = q
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          (p.codeSnippet?.toLowerCase().includes(q) ?? false) ||
          (p.author.name?.toLowerCase().includes(q) ?? false) ||
          p.author.username.toLowerCase().includes(q)
      )
    : posts;

  const filteredGroups = q
    ? groups.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          (g.description?.toLowerCase().includes(q) ?? false) ||
          g.members.some(
            (m) =>
              m.username.toLowerCase().includes(q) ||
              (m.name?.toLowerCase().includes(q) ?? false)
          )
      )
    : groups;

  async function handleCreatePost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (content.trim().length < 3) {
      setPostError("Escreva pelo menos 3 caracteres para publicar.");
      return;
    }

    setCreatingPost(true);
    setPostError(null);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          codeSnippet: showCodeEditor && codeSnippet.trim() ? codeSnippet : undefined,
          language: showCodeEditor && codeSnippet.trim() ? language : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setPostError(data.error || "Não foi possível publicar o post.");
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

  async function handleToggleGroup(groupId: string) {
    setGroupLoading((prev) => ({ ...prev, [groupId]: true }));
    try {
      const res = await fetch("/api/community/groups/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setGroupLoading((prev) => ({ ...prev, [groupId]: false }));
    }
  }

  async function handleCreateGroup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (groupName.trim().length < 3) {
      setCreateGroupError("O nome do grupo precisa ter pelo menos 3 caracteres.");
      return;
    }

    setCreatingGroup(true);
    setCreateGroupError(null);
    try {
      const res = await fetch("/api/community/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: groupName.trim(),
          description: groupDesc.trim() || undefined,
          inviteUserIds: selectedInitialInvites,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        group?: { id: string };
      };
      if (!res.ok) {
        setCreateGroupError(data.error || "Não foi possível criar o grupo.");
        return;
      }

      setGroupName("");
      setGroupDesc("");
      setSelectedInitialInvites([]);
      setCreateGroupOpen(false);
      if (data.group?.id) {
        router.push(`/community/groups/${data.group.id}`);
      }
      router.refresh();
    } catch {
      setCreateGroupError("Erro de conexão ao criar grupo.");
    } finally {
      setCreatingGroup(false);
    }
  }

  async function handleInviteToGroup(
    groupId: string,
    payload: { userId?: string; username?: string }
  ) {
    const busyKey = payload.userId ?? "username-form";
    setInviteBusyUserId(busyKey);
    setInviteFeedback(null);
    try {
      const res = await fetch("/api/community/groups/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, ...payload }),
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
      setInviteSearch("");
      setInviteFeedback({
        type: "success",
        message: `@${data.member?.username ?? "dev"} entrou no grupo!`,
      });
      router.refresh();
    } finally {
      setInviteBusyUserId(null);
    }
  }

  async function handleDeletePost(postId: string) {
    if (!window.confirm("Deseja excluir esta publicação?")) return;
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
    if (!window.confirm("Deseja excluir este comentário?")) return;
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

  async function handleToggleFriend(targetUserId: string) {
    const isAlreadyFriend = friendIds.has(targetUserId);
    setFriendBusyId(targetUserId);
    setFriendIds((prev) => {
      const next = new Set(prev);
      if (isAlreadyFriend) next.delete(targetUserId);
      else next.add(targetUserId);
      return next;
    });
    try {
      const url = isAlreadyFriend
        ? `/api/friends?friendId=${encodeURIComponent(targetUserId)}`
        : "/api/friends";
      const res = await fetch(url, {
        method: isAlreadyFriend ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: targetUserId }),
      });
      if (!res.ok) {
        setFriendIds((prev) => {
          const next = new Set(prev);
          if (isAlreadyFriend) next.add(targetUserId);
          else next.delete(targetUserId);
          return next;
        });
        return;
      }
      router.refresh();
    } catch {
      setFriendIds((prev) => {
        const next = new Set(prev);
        if (isAlreadyFriend) next.add(targetUserId);
        else next.delete(targetUserId);
        return next;
      });
    } finally {
      setFriendBusyId(null);
    }
  }

  const otherUsers = directoryUsers.filter((u) => u.id !== currentUserId);

  return (
    <div className="space-y-6">
      {/* Barra de Pesquisa + Ação Criar Grupo */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar posts, códigos, grupos ou membros..."
            className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-8 text-sm text-ink placeholder-ink-subtle outline-none transition focus:border-line-active focus:bg-elevated"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateGroupError(null);
            setCreateGroupOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Criar Grupo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Coluna Principal: Novo Post + Feed */}
        <div className="space-y-5 lg:col-span-8">
          {/* Formulário de Novo Post */}
          <form
            onSubmit={handleCreatePost}
            className="space-y-4 rounded-xl border border-line bg-surface p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">
                Nova publicação como {currentUserName}
              </h2>
              <button
                type="button"
                onClick={() => setShowCodeEditor((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  showCodeEditor
                    ? "border-ember/50 bg-ember/15 text-ink"
                    : "border-line bg-elevated text-ink-muted hover:border-line-active hover:text-ink"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{showCodeEditor ? "Remover Código" : "Adicionar Código"}</span>
              </button>
            </div>

            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Compartilhe uma dúvida, aprendizado, código ou convite para estudar..."
              className="w-full resize-none rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none transition focus:border-line-active"
            />

            {showCodeEditor && (
              <div className="space-y-3 rounded-lg border border-line bg-canvas p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="code-lang-select"
                    className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-subtle"
                  >
                    Linguagem
                  </label>
                  <select
                    id="code-lang-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-md border border-line-active bg-elevated px-2.5 py-1 font-mono text-xs text-ink outline-none"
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
                  placeholder="// Escreva ou cole seu código aqui..."
                  className="w-full rounded-lg border border-line bg-[#131211] p-3 font-mono text-xs text-ink placeholder-ink-subtle outline-none focus:border-line-active"
                />

                {codeSnippet.trim().length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      Pré-visualização
                    </span>
                    <CodeBlock code={codeSnippet} language={language} />
                  </div>
                )}
              </div>
            )}

            {postError && <p className="text-xs font-medium text-ember">{postError}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={creatingPost}
                className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#100F0E] transition hover:bg-white disabled:opacity-50"
              >
                {creatingPost ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Publicar</span>
              </button>
            </div>
          </form>

          {/* Feed de Posts */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-active bg-surface p-10 text-center">
              <MessageSquare className="mx-auto mb-2 h-7 w-7 text-ink-subtle" />
              <p className="text-sm font-medium text-ink-muted">
                Nenhuma publicação encontrada.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const displayName = post.author.name || post.author.username;
                const isCommenting = Boolean(commentLoading[post.id]);
                const isAuthorCurrent = post.author.id === currentUserId;
                const isAuthorFriend = friendIds.has(post.author.id);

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
                            <span className="truncate text-sm font-bold text-ink transition group-hover:text-ember">
                              {displayName}
                            </span>
                            <span className="font-mono text-xs text-ink-subtle">
                              @{post.author.username}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-3 text-[11px] text-ink-muted">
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

                      <div className="flex shrink-0 items-center gap-1.5">
                        {!isAuthorCurrent && (
                          <button
                            type="button"
                            disabled={friendBusyId === post.author.id}
                            onClick={() => handleToggleFriend(post.author.id)}
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isAuthorFriend
                                ? "border-sage/35 bg-sage/10 text-sage"
                                : "border-line bg-elevated text-ink-muted hover:border-line-active hover:text-ink"
                            }`}
                          >
                            {friendBusyId === post.author.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isAuthorFriend ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Seguindo</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-3 w-3" />
                                <span>Seguir</span>
                              </>
                            )}
                          </button>
                        )}
                        {(isAuthorCurrent || isAdmin) && (
                          <button
                            type="button"
                            disabled={deletingKey === `post:${post.id}`}
                            onClick={() => handleDeletePost(post.id)}
                            title="Excluir publicação"
                            aria-label="Excluir publicação"
                            className="rounded-md p-1.5 text-ink-subtle transition hover:bg-ember/15 hover:text-ember disabled:opacity-40"
                          >
                            {deletingKey === `post:${post.id}` ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                      {post.content}
                    </p>

                    {post.codeSnippet && (
                      <CodeBlock code={post.codeSnippet} language={post.language} />
                    )}

                    {/* Reações & Comentários */}
                    <div className="space-y-3 border-t border-line pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <PostLikeButton
                          postId={post.id}
                          initialCount={post.likesCount ?? 0}
                          initialLiked={Boolean(post.likedByMe)}
                        />
                        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                          <MessageSquare className="h-3.5 w-3.5 text-ink-subtle" />
                          <span>
                            {post.comments.length}{" "}
                            {post.comments.length === 1 ? "comentário" : "comentários"}
                          </span>
                        </div>
                      </div>

                      {post.comments.length > 0 && (
                        <div className="space-y-2">
                          {post.comments.map((comment) => {
                            const canDeleteComment =
                              comment.author.id === currentUserId || isAdmin;
                            const canMarkSolution =
                              post.author.id === currentUserId || Boolean(isAdmin);
                            return (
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
                                    className="font-semibold text-ink transition hover:text-ember"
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
                                    {canDeleteComment && (
                                      <button
                                        type="button"
                                        disabled={deletingKey === `comment:${comment.id}`}
                                        onClick={() => handleDeleteComment(comment.id)}
                                        title="Excluir comentário"
                                        aria-label="Excluir comentário"
                                        className="rounded p-0.5 text-ink-subtle transition hover:text-ember"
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
                                  canMarkSolution={canMarkSolution}
                                />
                              </div>
                            );
                          })}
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
                          placeholder="Escreva uma resposta..."
                          className="flex-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder-ink-subtle outline-none transition focus:border-line-active"
                        />
                        <button
                          type="submit"
                          disabled={
                            isCommenting || (commentDrafts[post.id] ?? "").trim().length < 2
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-semibold text-ink transition hover:border-line-active hover:bg-hover disabled:opacity-45"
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

        {/* Sidebar: Grupos de Estudo Completos */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="sticky top-20 rounded-xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-ember" />
                <h2 className="text-sm font-bold text-ink">
                  Grupos de Estudo ({filteredGroups.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreateGroupError(null);
                  setCreateGroupOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-line-active bg-elevated px-2 py-1 text-[11px] font-semibold text-ink transition hover:border-ember hover:text-ember"
              >
                <Plus className="h-3 w-3" />
                <span>Novo</span>
              </button>
            </div>

            {filteredGroups.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Nenhum grupo encontrado. Crie o primeiro grupo clicando em &ldquo;+ Novo&rdquo;.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredGroups.map((group) => {
                  const isBusy = Boolean(groupLoading[group.id]);
                  const previewMembers = group.members.slice(0, 4);
                  const extraMembers = Math.max(0, group.membersCount - previewMembers.length);

                  return (
                    <div
                      key={group.id}
                      className="rounded-lg border border-line bg-canvas p-3.5 transition hover:border-line-active"
                    >
                      <Link href={`/community/groups/${group.id}`} className="block text-left">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-ink hover:text-ember">
                            {group.name}
                          </h3>
                          <span className="shrink-0 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                            {group.membersCount}{" "}
                            {group.membersCount === 1 ? "membro" : "membros"}
                          </span>
                        </div>
                        {group.description && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                            {group.description}
                          </p>
                        )}
                      </Link>

                      {/* Avatares dos membros + Abrir Comunidade Privada */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/community/groups/${group.id}`}
                          className="flex items-center gap-2 text-left"
                        >
                          <div className="flex -space-x-2">
                            {previewMembers.map((m) => (
                              <UserAvatar
                                key={m.id}
                                name={m.name}
                                username={m.username}
                                avatarUrl={m.avatarUrl}
                                avatarColor={m.avatarColor}
                                avatarIcon={m.avatarIcon}
                                size="xs"
                                className="ring-2 ring-canvas"
                              />
                            ))}
                            {extraMembers > 0 && (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-elevated font-mono text-[10px] font-bold text-ink-muted ring-2 ring-canvas">
                                +{extraMembers}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-ember hover:underline">
                            {group.isMember ? "Abrir sala privada →" : "Ver grupo →"}
                          </span>
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleGroup(group.id)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                            group.isMember
                              ? "border-sage/35 bg-sage/10 text-sage hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
                              : "border-line-active bg-elevated text-ink hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : group.isMember ? (
                            <>
                              <UserCheck className="h-3 w-3" />
                              <span>Membro</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3" />
                              <span>Entrar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Modal: Criar Novo Grupo */}
      {createGroupOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget && !creatingGroup) {
                setCreateGroupOpen(false);
              }
            }}
          >
            <div className="relative my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-line-active bg-surface p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => !creatingGroup && setCreateGroupOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-base font-bold text-ink">Criar Grupo de Estudo</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Monte uma sala temática, chame pessoas para estudar juntas e acompanhe os membros.
            </p>

            <form onSubmit={handleCreateGroup} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Nome do Grupo *
                </label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Ex: Clube de Next.js & Arquitetura"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Descrição
                </label>
                <textarea
                  rows={2}
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Sobre o que vocês vão estudar e trocar ideias nesse grupo?"
                  className="w-full resize-none rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <div>
                <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Convidar membros iniciais ({selectedInitialInvites.length} selecionados)
                </span>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-line bg-canvas p-2">
                  {otherUsers.map((dev) => {
                    const checked = selectedInitialInvites.includes(dev.id);
                    return (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() =>
                          setSelectedInitialInvites((prev) =>
                            checked ? prev.filter((id) => id !== dev.id) : [...prev, dev.id]
                          )
                        }
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                          checked ? "bg-elevated ring-1 ring-ember/50" : "hover:bg-surface"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <UserAvatar
                            name={dev.name}
                            username={dev.username}
                            avatarUrl={dev.avatarUrl}
                            avatarColor={dev.avatarColor}
                            avatarIcon={dev.avatarIcon}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">
                              {dev.name || dev.username}
                            </p>
                            <p className="truncate font-mono text-[11px] text-ink-subtle">
                              @{dev.username}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] ${
                            checked
                              ? "border-ember bg-ember text-[#100F0E]"
                              : "border-line-active bg-surface text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {createGroupError && (
                <p className="text-xs font-medium text-ember">{createGroupError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={creatingGroup}
                  onClick={() => setCreateGroupOpen(false)}
                  className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-elevated hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creatingGroup}
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover disabled:opacity-50"
                >
                  {creatingGroup ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>Criar Grupo</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Modal: Detalhes do Grupo, Lista de Membros & Convidar Pessoas */}
      {activeGroup &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setActiveGroupId(null);
              }
            }}
          >
            <div className="relative my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line-active bg-surface shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-line p-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-ink">{activeGroup.name}</h2>
                  <span className="rounded border border-line-active bg-elevated px-2 py-0.5 font-mono text-xs font-semibold text-ochre">
                    {activeGroup.membersCount}{" "}
                    {activeGroup.membersCount === 1 ? "pessoa" : "pessoas"}
                  </span>
                </div>
                {activeGroup.description && (
                  <p className="mt-1 text-xs text-ink-muted">{activeGroup.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={closeGroupModal}
                aria-label="Fechar grupo"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 divide-y divide-line overflow-y-auto md:grid-cols-2 md:divide-x md:divide-y-0">
              {/* Coluna Esquerda: Membros do Grupo */}
              <div className="space-y-3 p-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Membros do Grupo ({activeGroup.members.length})
                </h3>
                <div className="space-y-2">
                  {activeGroup.members.map((member) => {
                    const isMe = member.id === currentUserId;
                    const isFriend = friendIds.has(member.id);
                    const isBusy = friendBusyId === member.id;

                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas p-2.5"
                      >
                        <Link
                          href={`/u/${member.username}`}
                          onClick={closeGroupModal}
                          className="group flex min-w-0 flex-1 items-center gap-2.5"
                        >
                          <UserAvatar
                            name={member.name}
                            username={member.username}
                            avatarUrl={member.avatarUrl}
                            avatarColor={member.avatarColor}
                            avatarIcon={member.avatarIcon}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink transition group-hover:text-ember">
                              {member.name || member.username}{" "}
                              {isMe && (
                                <span className="font-normal text-ember">(você)</span>
                              )}
                            </p>
                            <p className="truncate font-mono text-[11px] text-ink-subtle">
                              <span className="text-sage">{member.weeklyXp} XP</span> • @
                              {member.username}
                            </p>
                          </div>
                        </Link>

                        {!isMe && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleFriend(member.id)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                              isFriend
                                ? "border-sage/35 bg-sage/10 text-sage"
                                : "border-line bg-elevated text-ink-muted hover:border-line-active hover:text-ink"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isFriend ? (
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

              {/* Coluna Direita: Convidar Pessoas */}
              <div className="space-y-3 p-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Convidar Pessoas
                </h3>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inviteSearch.trim()) return;
                    handleInviteToGroup(activeGroup.id, { username: inviteSearch.trim() });
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                    <input
                      type="text"
                      value={inviteSearch}
                      onChange={(e) => setInviteSearch(e.target.value)}
                      placeholder="Buscar ou digitar @username"
                      className="w-full rounded-lg border border-line-active bg-canvas py-2 pl-8 pr-2.5 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={
                      inviteBusyUserId === "username-form" || inviteSearch.trim().length < 2
                    }
                    className="rounded-lg bg-ember px-3 py-2 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover disabled:opacity-50"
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

                <div className="space-y-1.5">
                  {(() => {
                    const memberIdSet = new Set(activeGroup.members.map((m) => m.id));
                    const iq = inviteSearch.trim().toLowerCase().replace(/^@+/, "");
                    const candidates = directoryUsers.filter((u) => {
                      if (memberIdSet.has(u.id)) return false;
                      if (!iq) return true;
                      return (
                        u.username.toLowerCase().includes(iq) ||
                        (u.name?.toLowerCase().includes(iq) ?? false)
                      );
                    });

                    if (candidates.length === 0) {
                      return (
                        <p className="rounded-lg border border-dashed border-line p-4 text-center text-xs text-ink-subtle">
                          Todos os devs disponíveis já estão neste grupo!
                        </p>
                      );
                    }

                    return candidates.map((dev) => {
                      const isInviting = inviteBusyUserId === dev.id;
                      return (
                        <div
                          key={dev.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas p-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <UserAvatar
                              name={dev.name}
                              username={dev.username}
                              avatarUrl={dev.avatarUrl}
                              avatarColor={dev.avatarColor}
                              avatarIcon={dev.avatarIcon}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-ink">
                                {dev.name || dev.username}
                              </p>
                              <p className="truncate font-mono text-[11px] text-ink-subtle">
                                @{dev.username}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isInviting}
                            onClick={() =>
                              handleInviteToGroup(activeGroup.id, { userId: dev.id })
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line-active bg-elevated px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                          >
                            {isInviting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <>
                                <UserPlus className="h-3 w-3" />
                                <span>Convidar</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
