import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseEquippedDeskItems } from "@/lib/shop-catalog";
import { computeAndSyncStreaksForUsers } from "@/lib/streak";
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
  let cleanUsername = "";
  try {
    cleanUsername = decodeURIComponent(rawUsername).replace(/^@+/, "").trim();
  } catch {
    notFound();
  }
  if (!cleanUsername) {
    notFound();
  }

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
      equippedFrame: true,
      equippedDeskItems: true,
      xp: true,
      weeklyXp: true,
      streak: true,
      streakFreezes: true,
    },
  });

  if (!targetUser) {
    notFound();
  }

  const liveStreakMap = await computeAndSyncStreaksForUsers(prisma, [
    {
      id: targetUser.id,
      streak: targetUser.streak,
      streakFreezes: targetUser.streakFreezes,
    },
  ]);
  const liveStreak = liveStreakMap.get(targetUser.id) ?? 0;

  const [
    progressRows,
    ticketRows,
    friendsCount,
    groupsCount,
    postRows,
    commentRows,
    allTracks,
    duelWinsCount,
    dailyBugWinsCount,
    certificates,
    viewerFriendship,
  ] = await Promise.all([
    prisma.userProgress.findMany({
      where: { userId: targetUser.id, completed: true },
      select: {
        lessonId: true,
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
    prisma.track.findMany({
      where: { isAiGenerated: false },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        title: true,
        slug: true,
        modules: {
          select: {
            lessons: { select: { id: true } },
          },
        },
      },
    }),
    prisma.duel.count({
      where: { winnerId: targetUser.id, status: "COMPLETED" },
    }),
    prisma.dailyChallengeAttempt.count({
      where: { userId: targetUser.id, correct: true },
    }),
    prisma.certificate.findMany({
      where: { userId: targetUser.id },
      orderBy: { issuedAt: "desc" },
      select: {
        trackId: true,
        code: true,
        issuedAt: true,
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

  const completedLessonSet = new Set(progressRows.map((p) => p.lessonId));
  const certByTrackId = new Map(certificates.map((c) => [c.trackId, c]));

  const countTrackLessons = (slug: string) => {
    const t = allTracks.find((row) => row.slug === slug);
    return t ? t.modules.reduce((acc, m) => acc + m.lessons.length, 0) : 0;
  };
  const countTrackCompleted = (slug: string) =>
    progressRows.filter((p) => p.lesson.module.track.slug === slug).length;

  const logicTotalCount = countTrackLessons("logica-de-programacao");
  const logicCompletedCount = countTrackCompleted("logica-de-programacao");
  const pythonTotalCount = countTrackLessons("python-do-zero");
  const pythonCompletedCount = countTrackCompleted("python-do-zero");
  const jsTotalCount = countTrackLessons("fundamentos-de-javascript");
  const jsCompletedCount = countTrackCompleted("fundamentos-de-javascript");

  const certificateTracks = allTracks.map((t) => {
    const lessonIds = t.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const completedLessons = lessonIds.filter((id) => completedLessonSet.has(id)).length;
    const cert = certByTrackId.get(t.id) ?? null;
    return {
      trackId: t.id,
      trackTitle: t.title,
      totalLessons: lessonIds.length,
      completedLessons,
      eligible: lessonIds.length > 0 && completedLessons >= lessonIds.length,
      certificateCode: cert?.code ?? null,
      issuedAt: cert?.issuedAt.toISOString() ?? null,
    };
  });

  const achievements = computeUserAchievements({
    completedLessonsCount: progressRows.length,
    logicCompletedCount,
    logicTotalCount,
    pythonCompletedCount,
    pythonTotalCount,
    jsCompletedCount,
    jsTotalCount,
    completedTicketCodes: ticketRows.map((t) => t.ticketCode),
    streak: liveStreak,
    friendsCount,
    groupsCount,
    postsCount: postRows.length,
    commentsCount: commentRows.length,
    duelWinsCount,
    dailyBugWinsCount,
    certificatesCount: certificates.length,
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
        streak: liveStreak,
        equippedDeskItems: parseEquippedDeskItems(targetUser.equippedDeskItems),
        completedLessons: progressRows.length,
        completedTickets: ticketRows.length,
        friendsCount,
      }}
      isOwnProfile={viewer.id === targetUser.id}
      initialIsFriend={Boolean(viewerFriendship)}
      achievements={achievements}
      activityCalendar={activityCalendar}
      certificateTracks={certificateTracks}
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
