import Link from "next/link";
import { Code2, MessageSquare, MessagesSquare } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";

export interface ProfileActivityPost {
  id: string;
  content: string;
  codeSnippet: string | null;
  language: string | null;
  createdAt: string;
  commentsCount: number;
}

export interface ProfileActivityComment {
  id: string;
  content: string;
  createdAt: string;
  postId: string;
  postExcerpt: string;
  postAuthorUsername: string;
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

export function UserActivityFeed({
  posts,
  comments,
  userLabel,
}: {
  posts: ProfileActivityPost[];
  comments: ProfileActivityComment[];
  userLabel: string;
}) {
  return (
    <div className="space-y-6">
      {/* Comentários e Dúvidas na Comunidade */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-ochre" />
            <h3 className="text-sm font-bold text-ink">
              Comentários na Comunidade ({comments.length})
            </h3>
          </div>
          <Link
            href="/community"
            className="font-mono text-[11px] font-medium text-ember hover:underline"
          >
            Ir para Comunidade →
          </Link>
        </div>

        {comments.length === 0 ? (
          <p className="py-4 text-center text-xs text-ink-muted">
            {userLabel} ainda não comentou nenhuma publicação na comunidade.
          </p>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-lg border border-line bg-canvas p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-subtle">
                  <span>
                    Comentou no post de{" "}
                    <Link
                      href={`/u/${comment.postAuthorUsername}`}
                      className="font-mono font-semibold text-ink-muted hover:text-ember"
                    >
                      @{comment.postAuthorUsername}
                    </Link>
                  </span>
                  <span className="font-mono">{formatDatePtBr(comment.createdAt)}</span>
                </div>

                <p className="rounded border-l-2 border-line-active bg-surface/60 px-2.5 py-1.5 text-[11px] italic text-ink-subtle line-clamp-2">
                  &ldquo;{comment.postExcerpt}&rdquo;
                </p>

                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Publicações e Dúvidas */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <MessagesSquare className="h-4 w-4 text-sage" />
            <h3 className="text-sm font-bold text-ink">
              Publicações &amp; Dúvidas ({posts.length})
            </h3>
          </div>
          <Link
            href="/community"
            className="font-mono text-[11px] font-medium text-ember hover:underline"
          >
            Ver feed completo →
          </Link>
        </div>

        {posts.length === 0 ? (
          <p className="py-4 text-center text-xs text-ink-muted">
            {userLabel} ainda não publicou posts ou trechos de código.
          </p>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="space-y-3 rounded-lg border border-line bg-canvas p-4"
              >
                <div className="flex items-center justify-between text-[11px] text-ink-subtle">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    {post.codeSnippet && (
                      <>
                        <Code2 className="h-3.5 w-3.5 text-ember" />
                        <span>{post.language || "código"}</span>
                        <span>•</span>
                      </>
                    )}
                    <span>
                      {post.commentsCount}{" "}
                      {post.commentsCount === 1 ? "comentário" : "comentários"}
                    </span>
                  </span>
                  <span className="font-mono">{formatDatePtBr(post.createdAt)}</span>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                  {post.content}
                </p>

                {post.codeSnippet && (
                  <CodeBlock
                    code={post.codeSnippet}
                    language={post.language || "javascript"}
                  />
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
