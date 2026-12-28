import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  computeAndSyncStreaksForUsers,
  getDaysLeftInBrazilWeek,
} from "@/lib/streak";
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
    where: { isBanned: false },
    orderBy: [{ weeklyXp: "desc" }, { xp: "desc" }, { streak: "desc" }],
    include: {
      _count: {
        select: {
          progress: {
            where: { completed: true },
          },
          ticketCompletions: true,
        },
      },
    },
  });

  const [friendships, liveStreaks] = await Promise.all([
    currentUser
      ? prisma.friendship.findMany({
          where: { userId: currentUser.id },
          select: { friendId: true },
        })
      : Promise.resolve([]),
    computeAndSyncStreaksForUsers(
      prisma,
      allUsers.map((u) => ({
        id: u.id,
        streak: u.streak,
        streakFreezes: u.streakFreezes,
      }))
    ),
  ]);

  const friendIds = new Set(friendships.map((f) => f.friendId));

  const players: RankedPlayer[] = allUsers
    .map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      title: u.title,
      avatarUrl: u.avatarUrl,
      avatarColor: u.avatarColor,
      avatarIcon: u.avatarIcon,
      equippedFrame: u.equippedFrame,
      xp: u.xp,
      weeklyXp: u.weeklyXp,
      streak: liveStreaks.get(u.id) ?? 0,
      completedLessons: u._count.progress,
      completedTickets: u._count.ticketCompletions,
      isFriend: friendIds.has(u.id),
      isCurrentUser: currentUser ? u.id === currentUser.id : false,
    }))
    .sort((a, b) => b.weeklyXp - a.weeklyXp || b.xp - a.xp || b.streak - a.streak);

  // Dias restantes até segunda-feira 00:00 (fuso America/Sao_Paulo)
  const daysLeftInWeek = getDaysLeftInBrazilWeek();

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
