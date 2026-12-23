"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ThumbsUp } from "lucide-react";

export function PostLikeButton({
  postId,
  initialCount,
  initialLiked,
}: {
  postId: string;
  initialCount: number;
  initialLiked: boolean;
}) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(initialLiked);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    const prevLiked = liked;
    const prevCount = count;
    setBusy(true);
    setLiked(!prevLiked);
    setCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "LIKE_POST", postId }),
      });
      if (!res.ok) {
        setLiked(prevLiked);
        setCount(prevCount);
      } else {
        const data = (await res.json().catch(() => ({}))) as {
          liked?: boolean;
          count?: number;
        };
        if (typeof data.liked === "boolean") setLiked(data.liked);
        if (typeof data.count === "number") setCount(data.count);
      }
    } catch {
      setLiked(prevLiked);
      setCount(prevCount);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={toggle}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
        liked
          ? "border-ember/45 bg-ember/15 text-ember"
          : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
      }`}
    >
      <ThumbsUp className={`h-3.5 w-3.5 ${liked ? "fill-ember/30" : ""}`} />
      <span>Ajudou{count > 0 ? ` (${count})` : ""}</span>
    </button>
  );
}

export function CommentActionsBar({
  commentId,
  initialLikesCount,
  initialLiked,
  initialIsSolution,
  canMarkSolution,
}: {
  commentId: string;
  initialLikesCount: number;
  initialLiked: boolean;
  initialIsSolution: boolean;
  canMarkSolution: boolean;
}) {
  const router = useRouter();
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [liked, setLiked] = useState(initialLiked);
  const [isSolution, setIsSolution] = useState(initialIsSolution);
  const [busy, setBusy] = useState(false);

  async function toggleLike() {
    if (busy) return;
    const prevLiked = liked;
    const prevCount = likesCount;
    setBusy(true);
    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "LIKE_COMMENT", commentId }),
      });
      if (!res.ok) {
        setLiked(prevLiked);
        setLikesCount(prevCount);
      }
    } catch {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    } finally {
      setBusy(false);
    }
  }

  async function toggleSolution() {
    if (busy || !canMarkSolution) return;
    const prev = isSolution;
    setBusy(true);
    setIsSolution(!prev);
    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MARK_SOLUTION", commentId }),
      });
      if (!res.ok) {
        setIsSolution(prev);
      } else {
        router.refresh();
      }
    } catch {
      setIsSolution(prev);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={toggleLike}
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
          liked
            ? "border-ember/40 bg-ember/15 text-ember"
            : "border-line bg-surface text-ink-muted hover:text-ink"
        }`}
      >
        <ThumbsUp className="h-3 w-3" />
        <span>{likesCount > 0 ? likesCount : "Útil"}</span>
      </button>

      {isSolution && (
        <span className="inline-flex items-center gap-1 rounded-md border border-sage/45 bg-sage/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sage">
          <CheckCircle2 className="h-3 w-3" />
          Solução Verificada
        </span>
      )}

      {canMarkSolution && (
        <button
          type="button"
          disabled={busy}
          onClick={toggleSolution}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted transition hover:border-sage/45 hover:text-sage"
        >
          <CheckCircle2 className="h-3 w-3" />
          <span>{isSolution ? "Desmarcar solução" : "Marcar como solução"}</span>
        </button>
      )}
    </div>
  );
}
