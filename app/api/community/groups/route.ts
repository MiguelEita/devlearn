import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Faça login para criar um grupo." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      description?: unknown;
      inviteUserIds?: unknown;
    } | null;

    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
    const description =
      typeof body?.description === "string" && body.description.trim().length > 0
        ? body.description.trim().slice(0, 260)
        : null;
    const rawInvites = Array.isArray(body?.inviteUserIds)
      ? body.inviteUserIds
          .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
          .slice(0, 20)
      : [];

    if (name.length < 3) {
      return NextResponse.json(
        { error: "O nome do grupo precisa ter pelo menos 3 caracteres." },
        { status: 400 }
      );
    }

    // Garantir criador + convidados válidos sem duplicatas
    const memberIdSet = new Set<string>([currentUser.id]);
    if (rawInvites.length > 0) {
      const validUsers = await prisma.user.findMany({
        where: { id: { in: rawInvites } },
        select: { id: true },
      });
      for (const u of validUsers) {
        memberIdSet.add(u.id);
      }
    }

    const group = await prisma.group.create({
      data: {
        name,
        description,
        members: {
          create: Array.from(memberIdSet).map((userId) => ({ userId })),
        },
      },
      include: {
        members: {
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

    revalidatePath("/community");
    revalidatePath("/profile");

    return NextResponse.json({ group }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/community/groups:", error);
    return NextResponse.json({ error: "Erro ao criar grupo." }, { status: 500 });
  }
}
