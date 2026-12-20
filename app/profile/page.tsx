import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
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
    logicTrack,
  ] = await Promise.all([
    prisma.user.findMany({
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
      where: { authorId: user.id },
      select: { createdAt: true },
    }),
    prisma.track.findUnique({
      where: { slug: "logica-de-programacao" },
      select: {
        modules: {
          select: {
            _count: { select: { lessons: true } },
          },
        },
      },
    }),
  ]);

  const friendIds = friendships.map((f) => f.friendId);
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
    streak: user.streak,
    friendsCount: friendIds.length,
    groupsCount,
    postsCount: postRows.length,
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
    avatarColor: user.avatarColor,
    avatarIcon: user.avatarIcon,
    xp: user.xp,
    weeklyXp: user.weeklyXp,
    streak: user.streak,
    lives: user.lives,
    maxLives: user.maxLives,
    completedLessons: progressRows.length,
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
