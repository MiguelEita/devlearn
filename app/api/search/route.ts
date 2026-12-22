import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 80);

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const friendships = await prisma.friendship.findMany({
      where: { userId: currentUser.id },
      select: { friendId: true },
    });
    const friendIds = new Set(friendships.map((f) => f.friendId));

    const cleanUserQuery = q.replace(/^@+/, "");

    const [users, groups, tracks] = await Promise.all([
      prisma.user.findMany({
        where: cleanUserQuery
          ? {
              isBanned: false,
              OR: [
                { username: { contains: cleanUserQuery, mode: "insensitive" } },
                { name: { contains: cleanUserQuery, mode: "insensitive" } },
                { title: { contains: cleanUserQuery, mode: "insensitive" } },
              ],
            }
          : { isBanned: false },
        orderBy: [{ weeklyXp: "desc" }, { xp: "desc" }],
        take: 6,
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
      prisma.group.findMany({
        where: q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }
          : undefined,
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          _count: { select: { members: true } },
        },
      }),
      prisma.track.findMany({
        where: q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }
          : undefined,
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          id: true,
          title: true,
          description: true,
          isAiGenerated: true,
          modules: {
            orderBy: { order: "asc" },
            take: 1,
            select: {
              lessons: {
                orderBy: { order: "asc" },
                take: 1,
                select: { id: true },
              },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        isCurrentUser: u.id === currentUser.id,
        isFriend: friendIds.has(u.id),
      })),
      groups: groups.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        membersCount: g._count.members,
      })),
      tracks: tracks.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        isAiGenerated: t.isAiGenerated,
        firstLessonId: t.modules[0]?.lessons[0]?.id ?? null,
      })),
    });
  } catch (error) {
    console.error("Erro em GET /api/search:", error);
    return NextResponse.json({ error: "Erro ao realizar busca." }, { status: 500 });
  }
}
