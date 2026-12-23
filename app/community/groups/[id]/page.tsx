import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isUserAdmin } from "@/lib/site-config";
import { GroupCommunityClient } from "@/components/GroupCommunityClient";

async function GroupCommunityContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const group = await prisma.group.findUnique({
    where: { id },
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
  });

  if (!group) {
    notFound();
  }

  const isMember = group.members.some((m) => m.userId === user.id);
  const adminFlag = isUserAdmin(user);
  const canRead = isMember || adminFlag;

  const [rawPosts, directoryUsers] = await Promise.all([
    canRead
      ? prisma.post.findMany({
          where: { groupId: group.id },
          orderBy: { createdAt: "desc" },
          take: 60,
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
        })
      : Promise.resolve([]),
    canRead
      ? prisma.user.findMany({
          where: { isBanned: false },
          orderBy: [{ weeklyXp: "desc" }, { name: "asc" }],
          take: 50,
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
        })
      : Promise.resolve([]),
  ]);

  return (
    <GroupCommunityClient
      group={{
        id: group.id,
        name: group.name,
        description: group.description,
        membersCount: group.members.length,
        members: canRead ? group.members.map((m) => m.user) : [],
      }}
      posts={rawPosts.map((p) => ({
        id: p.id,
        content: p.content,
        codeSnippet: p.codeSnippet,
        language: p.language,
        createdAt: p.createdAt.toISOString(),
        likesCount: p.likes.length,
        likedByMe: p.likes.some((l) => l.userId === user.id),
        author: p.author,
        comments: p.comments.map((c) => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt.toISOString(),
          isSolution: c.isSolution,
          likesCount: c.likes.length,
          likedByMe: c.likes.some((l) => l.userId === user.id),
          author: c.author,
        })),
      }))}
      directoryUsers={directoryUsers}
      currentUserId={user.id}
      currentUserName={user.name || user.username}
      isMember={isMember}
      isAdmin={adminFlag}
    />
  );
}

export default function GroupCommunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-xl border border-line bg-surface" />
          <div className="h-80 animate-pulse rounded-xl border border-line bg-surface" />
        </div>
      }
    >
      <GroupCommunityContent params={params} />
    </Suspense>
  );
}
