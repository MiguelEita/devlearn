import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      groupId?: unknown;
    } | null;

    const groupId = typeof body?.groupId === "string" ? body.groupId.trim() : "";
    if (!groupId) {
      return NextResponse.json({ error: "Informe o groupId." }, { status: 400 });
    }

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { id: true },
    });
    if (!group) {
      return NextResponse.json({ error: "Grupo não encontrado." }, { status: 404 });
    }

    const existing = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: user.id,
          groupId,
        },
      },
    });

    if (existing) {
      await prisma.groupMember.delete({
        where: { id: existing.id },
      });
      revalidatePath("/community");
      revalidatePath("/profile");
      return NextResponse.json({ joined: false });
    }

    await prisma.groupMember.create({
      data: {
        userId: user.id,
        groupId,
      },
    });

    revalidatePath("/community");
    revalidatePath("/profile");
    return NextResponse.json({ joined: true });
  } catch (error) {
    console.error("Erro em POST /api/community/groups/toggle:", error);
    return NextResponse.json({ error: "Erro ao atualizar grupo." }, { status: 500 });
  }
}
