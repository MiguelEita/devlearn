import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { createNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Faça login para convidar pessoas para um grupo." },
        { status: 401 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      groupId?: unknown;
      userId?: unknown;
      username?: unknown;
    } | null;

    const groupId = typeof body?.groupId === "string" ? body.groupId.trim() : "";
    if (!groupId) {
      return NextResponse.json({ error: "Informe o groupId." }, { status: 400 });
    }

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { id: true, name: true },
    });
    if (!group) {
      return NextResponse.json({ error: "Grupo não encontrado." }, { status: 404 });
    }

    // Apenas membros do grupo podem convidar outros devs
    const isMember = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: currentUser.id,
          groupId,
        },
      },
      select: { id: true },
    });
    if (!isMember) {
      return NextResponse.json(
        { error: "Entre no grupo antes de convidar outros membros." },
        { status: 403 }
      );
    }

    let targetUser = null;
    if (typeof body?.userId === "string" && body.userId.trim()) {
      targetUser = await prisma.user.findFirst({
        where: { id: body.userId.trim(), isBanned: false },
        select: { id: true, name: true, username: true },
      });
    } else if (typeof body?.username === "string" && body.username.trim()) {
      const cleaned = body.username.trim().replace(/^@+/, "");
      targetUser = await prisma.user.findFirst({
        where: {
          isBanned: false,
          username: { equals: cleaned, mode: "insensitive" },
        },
        select: { id: true, name: true, username: true },
      });
    } else {
      return NextResponse.json(
        { error: "Informe o @username ou usuário para convidar." },
        { status: 400 }
      );
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: "Nenhum dev encontrado com esse @username." },
        { status: 404 }
      );
    }

    const existing = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: targetUser.id,
          groupId,
        },
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: `@${targetUser.username} já faz parte deste grupo.` },
        { status: 409 }
      );
    }

    await prisma.groupMember.create({
      data: {
        userId: targetUser.id,
        groupId,
      },
    });

    await createNotification({
      userId: targetUser.id,
      actorId: currentUser.id,
      type: "GROUP_INVITE",
      title: `Você entrou no grupo ${group.name}`,
      body: `@${currentUser.username} convidou você para a comunidade privada "${group.name}".`,
      href: `/community/groups/${group.id}`,
    });

    revalidatePath("/community");
    revalidatePath(`/community/groups/${group.id}`);

    return NextResponse.json(
      {
        invited: true,
        member: {
          id: targetUser.id,
          name: targetUser.name,
          username: targetUser.username,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro em POST /api/community/groups/invite:", error);
    return NextResponse.json({ error: "Erro ao convidar membro." }, { status: 500 });
  }
}
