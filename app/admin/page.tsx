import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isUserAdmin } from "@/lib/site-config";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata = {
  title: "Painel Admin — Moderação",
};

async function AdminContent() {
  await connection();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!isUserAdmin(user)) {
    redirect("/");
  }

  const [users, posts, comments, groups, aiTracks] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ isBanned: "desc" }, { createdAt: "desc" }],
      take: 150,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isBanned: true,
        banReason: true,
        avatarUrl: true,
        avatarColor: true,
        avatarIcon: true,
        xp: true,
        streak: true,
        createdAt: true,
        _count: {
          select: { posts: true, comments: true },
        },
      },
    }),
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        content: true,
        codeSnippet: true,
        language: true,
        createdAt: true,
        author: { select: { username: true, name: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.comment.findMany({
      orderBy: { createdAt: "desc" },
      take: 120,
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: { select: { username: true } },
        post: { select: { content: true } },
      },
    }),
    prisma.group.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        _count: { select: { members: true } },
      },
    }),
    prisma.track.findMany({
      where: { isAiGenerated: true },
      orderBy: { createdAt: "desc" },
      take: 80,
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
        modules: {
          select: { _count: { select: { lessons: true } } },
        },
      },
    }),
  ]);

  return (
    <AdminDashboardClient
      adminId={user.id}
      users={users.map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        email: u.email,
        role: u.role,
        isBanned: u.isBanned,
        banReason: u.banReason,
        avatarUrl: u.avatarUrl,
        avatarColor: u.avatarColor,
        avatarIcon: u.avatarIcon,
        xp: u.xp,
        streak: u.streak,
        createdAt: u.createdAt.toISOString(),
        postsCount: u._count.posts,
        commentsCount: u._count.comments,
      }))}
      posts={posts.map((p) => ({
        id: p.id,
        content: p.content,
        codeSnippet: p.codeSnippet,
        language: p.language,
        createdAt: p.createdAt.toISOString(),
        authorUsername: p.author.username,
        authorName: p.author.name,
        commentsCount: p._count.comments,
      }))}
      comments={comments.map((c) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
        authorUsername: c.author.username,
        postExcerpt: c.post.content,
      }))}
      groups={groups.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        membersCount: g._count.members,
        createdAt: g.createdAt.toISOString(),
      }))}
      aiTracks={aiTracks.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        createdAt: t.createdAt.toISOString(),
        lessonsCount: t.modules.reduce((acc, m) => acc + m._count.lessons, 0),
      }))}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 border-b border-line pb-5">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-md border border-ochre/40 bg-ochre/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ochre">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Painel de Administração &amp; Moderação</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Central de Controle DevLearn
        </h1>
        <p className="text-sm text-ink-muted">
          Visualize usuários, remova publicações, comentários, grupos ou trilhas impróprias e
          aplique suspensões quando houver violação dos Termos de Uso.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
            <div className="h-80 animate-pulse rounded-xl border border-line bg-surface" />
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}
