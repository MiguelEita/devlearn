import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isUserAdmin } from "@/lib/site-config";
import { DiscordStudyBanner } from "@/components/DiscordIcon";
import {
  CommunityFeedClient,
  type CommunityGroupItem,
  type CommunityMemberUser,
  type CommunityPostItem,
} from "@/components/CommunityFeedClient";

async function CommunityContent({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [{ group: initialGroupId }, rawPosts, rawGroups, allUsers] =
    await Promise.all([
      searchParams,
      prisma.post.findMany({
        where: { groupId: null, author: { isBanned: false } },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              username: true,
              avatarUrl: true,
              avatarColor: true,
              avatarIcon: true,
              equippedFrame: true,
              xp: true,
              streak: true,
            },
          },
          likes: {
            select: { userId: true },
          },
          comments: {
            orderBy: [{ isSolution: "desc" }, { createdAt: "asc" }],
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                },
              },
              likes: {
                select: { userId: true },
              },
            },
          },
        },
      }),
      prisma.group.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          members: {
            orderBy: { joinedAt: "asc" },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                  title: true,
                  avatarUrl: true,
                  avatarColor: true,
                  avatarIcon: true,
                  weeklyXp: true,
                  streak: true,
                },
              },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: { isBanned: false },
        orderBy: [{ weeklyXp: "desc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          username: true,
          title: true,
          avatarUrl: true,
          avatarColor: true,
          avatarIcon: true,
          weeklyXp: true,
          streak: true,
        },
      }),
    ]);

  const friendships = user
    ? await prisma.friendship.findMany({
        where: { userId: user.id },
        select: { friendId: true },
      })
    : [];
  const friendIds = Array.from(new Set(friendships.map((f) => f.friendId)));

  const posts: CommunityPostItem[] = rawPosts.map((post) => ({
    id: post.id,
    content: post.content,
    codeSnippet: post.codeSnippet,
    language: post.language,
    createdAt: post.createdAt.toISOString(),
    likesCount: post.likes.length,
    likedByMe: post.likes.some((l) => l.userId === user.id),
    author: post.author,
    comments: post.comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      isSolution: comment.isSolution,
      likesCount: comment.likes.length,
      likedByMe: comment.likes.some((l) => l.userId === user.id),
      author: comment.author,
    })),
  }));

  const groups: CommunityGroupItem[] = rawGroups.map((group) => ({
    id: group.id,
    name: group.name,
    description: group.description,
    membersCount: group.members.length,
    isMember: user ? group.members.some((m) => m.userId === user.id) : false,
    members: group.members.map((m) => ({
      id: m.user.id,
      name: m.user.name,
      username: m.user.username,
      title: m.user.title,
      avatarUrl: m.user.avatarUrl,
      avatarColor: m.user.avatarColor,
      avatarIcon: m.user.avatarIcon,
      weeklyXp: m.user.weeklyXp,
      streak: m.user.streak,
    })),
  }));

  const directoryUsers: CommunityMemberUser[] = allUsers;

  return (
    <CommunityFeedClient
      posts={posts}
      groups={groups}
      directoryUsers={directoryUsers}
      currentUserId={user?.id ?? ""}
      currentUserName={user?.name || user?.username || "Dev"}
      isAdmin={isUserAdmin(user)}
      initialFriendIds={friendIds}
      initialOpenGroupId={initialGroupId ?? null}
    />
  );
}

function CommunitySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="h-44 animate-pulse rounded-xl border border-line bg-surface" />
        <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />
      </div>
      <div className="lg:col-span-4">
        <div className="h-80 animate-pulse rounded-xl border border-line bg-surface" />
      </div>
    </div>
  );
}

export default function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  return (
    <div className="space-y-7">
      <section className="space-y-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-ember">
            Comunidade &amp; Grupos de Estudo
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
            Troque código, crie grupos e estude junto.
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Publique trechos de código, monte seus próprios grupos de estudo, convide pessoas e
            acompanhe quem está ativo em cada sala.
          </p>
        </div>
        <DiscordStudyBanner />
      </section>

      <Suspense fallback={<CommunitySkeleton />}>
        <CommunityContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
