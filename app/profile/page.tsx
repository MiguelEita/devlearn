import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseEquippedDeskItems } from "@/lib/shop-catalog";
import {
  buildActivityCalendar,
  computeUserAchievements,
} from "@/lib/achievements";
import {
  ProfileClient,
  type ProfileUserData,
  type SwitchableProfile,
} from "@/components/ProfileClient";

async function ProfileContent() {
  await connection();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [
    allUsers,
    progressRows,
    ticketRows,
    friendships,
    groupsCount,
    postRows,
    commentRows,
    allTracks,
    duelWinsCount,
    dailyBugWinsCount,
    certificates,
  ] = await Promise.all([
    prisma.user.findMany({
      where: { isBanned: false },
      orderBy: [{ weeklyXp: "desc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        username: true,
        title: true,
        avatarUrl: true,
        avatarColor: true,
        avatarIcon: true,
        xp: true,
        weeklyXp: true,
        streak: true,
      },
    }),
    prisma.userProgress.findMany({
      where: { userId: user.id, completed: true },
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
      where: { userId: user.id },
      select: {
        ticketCode: true,
        completedAt: true,
      },
    }),
    prisma.friendship.findMany({
      where: { userId: user.id },
      select: { friendId: true },
    }),
    prisma.groupMember.count({
      where: { userId: user.id },
    }),
    prisma.post.findMany({
      where: { authorId: user.id, groupId: null },
      orderBy: { createdAt: "desc" },
      take: 30,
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
      where: { authorId: user.id, post: { groupId: null } },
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
      where: { winnerId: user.id, status: "COMPLETED" },
    }),
    prisma.dailyChallengeAttempt.count({
      where: { userId: user.id, correct: true },
    }),
    prisma.certificate.findMany({
      where: { userId: user.id },
      orderBy: { issuedAt: "desc" },
      select: {
        trackId: true,
        code: true,
        issuedAt: true,
      },
    }),
  ]);

  const friendIds = friendships.map((f) => f.friendId);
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
    streak: user.streak,
    friendsCount: friendIds.length,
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
  for (const t of ticketRows) {
    activityTimestamps.push(t.completedAt);
  }
  for (const post of postRows) {
    activityTimestamps.push(post.createdAt);
  }

  const activityCalendar = buildActivityCalendar(activityTimestamps, 84);

  const currentUserData: ProfileUserData = {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    title: user.title,
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    instagramUrl: user.instagramUrl,
    avatarColor: user.avatarColor,
    avatarIcon: user.avatarIcon,
    equippedFrame: user.equippedFrame,
    equippedDeskItems: parseEquippedDeskItems(user.equippedDeskItems),
    xp: user.xp,
    weeklyXp: user.weeklyXp,
    streak: user.streak,
    lives: user.lives,
    maxLives: user.maxLives,
    completedLessons: progressRows.length,
    completedTickets: ticketRows.length,
    friendsCount: friendIds.length,
  };

  const switchableProfiles: SwitchableProfile[] = allUsers;

  return (
    <ProfileClient
      currentUser={currentUserData}
      allProfiles={switchableProfiles}
      initialFriendIds={friendIds}
      achievements={achievements}
      activityCalendar={activityCalendar}
      certificateTracks={certificateTracks}
      userPosts={postRows.map((p) => ({
        id: p.id,
        content: p.content,
        codeSnippet: p.codeSnippet,
        language: p.language,
        createdAt: p.createdAt.toISOString(),
        commentsCount: p._count.comments,
      }))}
      userComments={commentRows.map((c) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
        postId: c.postId,
        postExcerpt: c.post.content,
        postAuthorUsername: c.post.author.username,
      }))}
      allowAccountSwitch={process.env.NODE_ENV !== "production"}
    />
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-44 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-xl border border-line bg-surface lg:col-span-8" />
        <div className="h-72 animate-pulse rounded-xl border border-line bg-surface lg:col-span-4" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
