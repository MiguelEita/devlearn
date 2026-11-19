import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      groupId?: unknown;
      userId?: unknown;
      username?: unknown;
    } | null;

    const groupId = typeof body?.groupId === "string" ? body.groupId.trim() : "";
    if (!groupId) {
      return NextResponse.json({ error: "Informe o groupId." }, { status: 400 });
    }

    const group = await prisma.group.findUnique({ where: { id: groupId } });
    if (!group) {
      return NextResponse.json({ error: "Grupo não encontrado." }, { status: 404 });
    }

    let targetUser = null;
    if (typeof body?.userId === "string" && body.userId.trim()) {
      targetUser = await prisma.user.findUnique({ where: { id: body.userId.trim() } });
    } else if (typeof body?.username === "string" && body.username.trim()) {
      const cleaned = body.username.trim().replace(/^@+/, "");
      targetUser = await prisma.user.findFirst({
        where: {
          username: { equals: cleaned, mode: "insensitive" },
        },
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

    revalidatePath("/community");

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
