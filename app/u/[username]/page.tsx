import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  buildActivityCalendar,
  computeUserAchievements,
} from "@/lib/achievements";
import { PublicProfileClient } from "@/components/PublicProfileClient";

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  await connection();

  const viewer = await getCurrentUser();
  if (!viewer) {
    redirect("/login");
  }

  const { username: rawUsername } = await params;
  const cleanUsername = decodeURIComponent(rawUsername).replace(/^@+/, "").trim();

  const targetUser = await prisma.user.findFirst({
    where: {
      username: { equals: cleanUsername, mode: "insensitive" },
      isBanned: false,
    },
    select: {
      id: true,
      username: true,
      name: true,
      avatarUrl: true,
      bio: true,
      title: true,
      githubUrl: true,
      linkedinUrl: true,
      instagramUrl: true,
      avatarColor: true,
      avatarIcon: true,
      xp: true,
      weeklyXp: true,
      streak: true,
    },
  });

  if (!targetUser) {
    notFound();
  }

  const [
    progressRows,
    ticketRows,
    friendsCount,
    groupsCount,
    postRows,
    commentRows,
    logicTrack,
    viewerFriendship,
  ] = await Promise.all([
    prisma.userProgress.findMany({
      where: { userId: targetUser.id, completed: true },
      select: {
        completedAt: true,
        lesson: {
          select: {
            module: {
              select: {
                track: { select: { slug: true } },
              },
            },
          },
        },
      },
    }),
    prisma.ticketCompletion.findMany({
      where: { userId: targetUser.id },
      select: { ticketCode: true, completedAt: true },
    }),
    prisma.friendship.count({ where: { userId: targetUser.id } }),
    prisma.groupMember.count({ where: { userId: targetUser.id } }),
    prisma.post.findMany({
      where: { authorId: targetUser.id, groupId: null },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        content: true,
        codeSnippet: true,
        language: true,
        createdAt: true,
        _count: { select: { comments: true } },
      },
    }),
    prisma.comment.findMany({
      where: { authorId: targetUser.id, post: { groupId: null } },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        content: true,
        createdAt: true,
        postId: true,
        post: {
          select: {
            content: true,
            author: { select: { username: true } },
          },
        },
      },
    }),
    prisma.track.findUnique({
      where: { slug: "logica-de-programacao" },
      select: {
        modules: {
          select: { _count: { select: { lessons: true } } },
        },
      },
    }),
    viewer.id !== targetUser.id
      ? prisma.friendship.findUnique({
          where: {
            userId_friendId: {
              userId: viewer.id,
              friendId: targetUser.id,
            },
          },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const logicTotalCount =
    logicTrack?.modules.reduce((acc, m) => acc + m._count.lessons, 0) ?? 0;
  const logicCompletedCount = progressRows.filter(
    (p) => p.lesson.module.track.slug === "logica-de-programacao"
  ).length;

  const achievements = computeUserAchievements({
    completedLessonsCount: progressRows.length,
    logicCompletedCount,
    logicTotalCount,
    completedTicketCodes: ticketRows.map((t) => t.ticketCode),
    streak: targetUser.streak,
    friendsCount,
    groupsCount,
    postsCount: postRows.length,
  });

  const activityTimestamps: Date[] = [];
  for (const p of progressRows) {
    if (p.completedAt) activityTimestamps.push(p.completedAt);
  }
  for (const t of ticketRows) activityTimestamps.push(t.completedAt);
  for (const post of postRows) activityTimestamps.push(post.createdAt);

  const activityCalendar = buildActivityCalendar(activityTimestamps, 84);

  return (
    <PublicProfileClient
      profile={{
        ...targetUser,
        completedLessons: progressRows.length,
        completedTickets: ticketRows.length,
        friendsCount,
      }}
      isOwnProfile={viewer.id === targetUser.id}
      initialIsFriend={Boolean(viewerFriendship)}
      achievements={achievements}
      activityCalendar={activityCalendar}
      posts={postRows.map((p) => ({
        id: p.id,
        content: p.content,
        codeSnippet: p.codeSnippet,
        language: p.language,
        createdAt: p.createdAt.toISOString(),
        commentsCount: p._count.comments,
      }))}
      comments={commentRows.map((c) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
        postId: c.postId,
        postExcerpt: c.post.content,
        postAuthorUsername: c.post.author.username,
      }))}
    />
  );
}

function PublicProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-52 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="h-72 animate-pulse rounded-xl border border-line bg-surface" />
    </div>
  );
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense fallback={<PublicProfileSkeleton />}>
      <PublicProfileContent params={params} />
    </Suspense>
  );
}
