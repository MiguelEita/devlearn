import type { NotificationType, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type DbClient = PrismaClient | Prisma.TransactionClient;

const INTERNAL_HREF_REGEX = /^\/(?!\/|\\)[A-Za-z0-9/_\-?=&.%#]*$/;

export function sanitizeInternalHref(href?: string | null): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (
    !trimmed ||
    trimmed.length > 240 ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    !INTERNAL_HREF_REGEX.test(trimmed)
  ) {
    return null;
  }
  try {
    const parsed = new URL(trimmed, "https://devlearn.internal");
    if (parsed.origin !== "https://devlearn.internal") return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`.slice(0, 240);
  } catch {
    return null;
  }
}

export async function createNotification(
  params: {
    userId: string;
    actorId?: string | null;
    type: NotificationType;
    title: string;
    body: string;
    href?: string | null;
  },
  db: DbClient = prisma
): Promise<void> {
  try {
    if (params.actorId && params.actorId === params.userId && params.type !== "PROMOTION") {
      return;
    }

    // Deduplicação anti-spam: evita flood do mesmo (userId, actorId, type, title) em 5 minutos
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentDuplicate = await db.notification.findFirst({
      where: {
        userId: params.userId,
        actorId: params.actorId ?? null,
        type: params.type,
        title: params.title.trim().slice(0, 120),
        createdAt: { gte: fiveMinAgo },
      },
      select: { id: true },
    });
    if (recentDuplicate) {
      return;
    }

    await db.notification.create({
      data: {
        userId: params.userId,
        actorId: params.actorId ?? null,
        type: params.type,
        title: params.title.trim().slice(0, 120),
        body: params.body.trim().slice(0, 280),
        href: sanitizeInternalHref(params.href),
      },
    });
  } catch (err) {
    console.error("Falha silenciosa ao criar notificação:", err);
  }
}
