import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  LeaderboardClient,
  type RankedPlayer,
} from "@/components/LeaderboardClient";

async function LeaderboardContent() {
  await connection();

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const allUsers = await prisma.user.findMany({
    orderBy: [{ weeklyXp: "desc" }, { xp: "desc" }, { streak: "desc" }],
    include: {
      _count: {
        select: {
          progress: {
            where: { completed: true },
          },
        },
      },
    },
  });

  const friendships = currentUser
    ? await prisma.friendship.findMany({
        where: { userId: currentUser.id },
        select: { friendId: true },
      })
    : [];

  const friendIds = new Set(friendships.map((f) => f.friendId));

  const players: RankedPlayer[] = allUsers.map((u) => ({
    id: u.id,
    name: u.name,
    username: u.username,
    title: u.title,
    avatarUrl: u.avatarUrl,
    avatarColor: u.avatarColor,
    avatarIcon: u.avatarIcon,
    xp: u.xp,
    weeklyXp: u.weeklyXp,
    streak: u.streak,
    completedLessons: u._count.progress,
    isFriend: friendIds.has(u.id),
    isCurrentUser: currentUser ? u.id === currentUser.id : false,
  }));

  // Dias restantes até domingo 23:59 (fim da temporada semanal)
  const dayOfWeek = new Date().getDay(); // 0 = domingo, 1 = segunda ... 6 = sábado
  const daysLeftInWeek = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;

  return (
    <LeaderboardClient
      players={players}
      currentUserId={currentUser?.id ?? ""}
      daysLeftInWeek={daysLeftInWeek}
    />
  );
}

function LeaderboardSkeleton() {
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

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <LeaderboardContent />
    </Suspense>
  );
}
