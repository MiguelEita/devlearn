import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
          id: true,
          type: true,
          title: true,
          body: true,
          href: true,
          read: true,
          createdAt: true,
        },
      }),
      prisma.notification.count({
        where: { userId: user.id, read: false },
      }),
    ]);

    return NextResponse.json({
      unreadCount,
      notifications: notifications.map((n) => ({
        ...n,
        createdAt: n.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Erro em GET /api/notifications:", error);
    return NextResponse.json(
      { error: "Erro ao carregar notificações." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      id?: unknown;
      markAll?: unknown;
    } | null;

    if (body?.markAll === true) {
      await prisma.notification.updateMany({
        where: { userId: user.id, read: false },
        data: { read: true },
      });
      return NextResponse.json({ ok: true, unreadCount: 0 });
    }

    const notificationId = typeof body?.id === "string" ? body.id.trim() : "";
    if (!notificationId || notificationId.length > 80) {
      return NextResponse.json(
        { error: "Informe o ID da notificação ou markAll: true." },
        { status: 400 }
      );
    }

    // Sempre filtra por userId para impedir IDOR
    const updated = await prisma.notification.updateMany({
      where: { id: notificationId, userId: user.id },
      data: { read: true },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "Notificação não encontrada." },
        { status: 404 }
      );
    }

    const unreadCount = await prisma.notification.count({
      where: { userId: user.id, read: false },
    });

    return NextResponse.json({ ok: true, unreadCount });
  } catch (error) {
    console.error("Erro em PATCH /api/notifications:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar notificações." },
      { status: 500 }
    );
  }
}
