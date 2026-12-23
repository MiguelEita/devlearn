import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { createNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      friendId?: unknown;
      username?: unknown;
    } | null;

    let targetUser = null;

    if (typeof body?.friendId === "string" && body.friendId.trim()) {
      targetUser = await prisma.user.findFirst({
        where: { id: body.friendId.trim(), isBanned: false },
        select: { id: true, name: true, username: true },
      });
    } else if (typeof body?.username === "string" && body.username.trim()) {
      const cleaned = body.username.trim().replace(/^@+/, "").toLowerCase();
      targetUser = await prisma.user.findFirst({
        where: {
          isBanned: false,
          username: {
            equals: cleaned,
            mode: "insensitive",
          },
        },
        select: { id: true, name: true, username: true },
      });
    } else {
      return NextResponse.json(
        { error: "Informe o @username ou ID do amigo." },
        { status: 400 }
      );
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: "Nenhum dev encontrado com esse @username." },
        { status: 404 }
      );
    }

    if (targetUser.id === currentUser.id) {
      return NextResponse.json(
        { error: "Você não pode adicionar a si mesmo como amigo." },
        { status: 400 }
      );
    }

    const existing = await prisma.friendship.findUnique({
      where: {
        userId_friendId: {
          userId: currentUser.id,
          friendId: targetUser.id,
        },
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: `@${targetUser.username} já está na sua lista de amigos.` },
        { status: 409 }
      );
    }

    await prisma.$transaction([
      prisma.friendship.upsert({
        where: {
          userId_friendId: {
            userId: currentUser.id,
            friendId: targetUser.id,
          },
        },
        update: {},
        create: {
          userId: currentUser.id,
          friendId: targetUser.id,
        },
      }),
      prisma.friendship.upsert({
        where: {
          userId_friendId: {
            userId: targetUser.id,
            friendId: currentUser.id,
          },
        },
        update: {},
        create: {
          userId: targetUser.id,
          friendId: currentUser.id,
        },
      }),
    ]);

    await createNotification({
      userId: targetUser.id,
      actorId: currentUser.id,
      type: "FOLLOW",
      title: "Novo amigo no DevLearn!",
      body: `@${currentUser.username} agora segue você e entrou na sua lista de amigos.`,
      href: `/u/${currentUser.username}`,
    });

    revalidatePath("/leaderboard");
    revalidatePath("/profile");
    revalidatePath("/community");

    return NextResponse.json(
      {
        added: true,
        friend: {
          id: targetUser.id,
          name: targetUser.name,
          username: targetUser.username,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro em POST /api/friends:", error);
    return NextResponse.json({ error: "Erro ao adicionar amigo." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const url = new URL(request.url);
    const queryFriendId = (url.searchParams.get("friendId") ?? "").trim();
    const body = (await request.json().catch(() => null)) as {
      friendId?: unknown;
    } | null;

    const friendId =
      queryFriendId || (typeof body?.friendId === "string" ? body.friendId.trim() : "");
    if (!friendId) {
      return NextResponse.json({ error: "Informe o friendId." }, { status: 400 });
    }

    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userId: currentUser.id, friendId },
          { userId: friendId, friendId: currentUser.id },
        ],
      },
    });

    revalidatePath("/leaderboard");
    revalidatePath("/profile");
    revalidatePath("/community");
    revalidatePath("/duels");

    return NextResponse.json({ removed: true });
  } catch (error) {
    console.error("Erro em DELETE /api/friends:", error);
    return NextResponse.json({ error: "Erro ao remover amigo." }, { status: 500 });
  }
}
