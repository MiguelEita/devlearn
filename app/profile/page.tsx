import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  ProfileClient,
  type ProfileUserData,
  type SwitchableProfile,
} from "@/components/ProfileClient";

async function ProfileContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const allUsers = await prisma.user.findMany({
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
  });

  const [completedLessons, friendships] = await Promise.all([
    prisma.userProgress.count({
      where: { userId: user.id, completed: true },
    }),
    prisma.friendship.findMany({
      where: { userId: user.id },
      select: { friendId: true },
    }),
  ]);

  const friendIds = friendships.map((f) => f.friendId);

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
    completedLessons,
    friendsCount: friendIds.length,
  };

  const switchableProfiles: SwitchableProfile[] = allUsers;

  return (
    <ProfileClient
      currentUser={currentUserData}
      allProfiles={switchableProfiles}
      initialFriendIds={friendIds}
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
