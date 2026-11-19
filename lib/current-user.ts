import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

export const DEFAULT_USER_EMAIL = "dev@plataforma.com";
export const USER_COOKIE_NAME = "devlearn_user_id";
export const LIFE_REGEN_MINUTES = 30;
const LIFE_REGEN_MS = LIFE_REGEN_MINUTES * 60 * 1000;

export async function getCurrentUser(): Promise<User | null> {
  let user: User | null = null;

  try {
    const cookieStore = await cookies();
    const activeUserId = cookieStore.get(USER_COOKIE_NAME)?.value;
    if (activeUserId) {
      user = await prisma.user.findUnique({
        where: { id: activeUserId },
      });
    }
  } catch {
    // Outside request context
  }

  if (!user) {
    user = await prisma.user.findUnique({
      where: { email: DEFAULT_USER_EMAIL },
    });
  }

  if (!user) {
    user = await prisma.user.findFirst({
      orderBy: { createdAt: "asc" },
    });
  }

  if (!user) {
    return null;
  }

  if (user.lives < user.maxLives) {
    const nowMs = Date.now();
    const lastRestMs = user.lastLifeRest.getTime();
    const elapsedMs = Math.max(0, nowMs - lastRestMs);
    const restoredLives = Math.floor(elapsedMs / LIFE_REGEN_MS);

    if (restoredLives > 0) {
      const nextLives = Math.min(user.maxLives, user.lives + restoredLives);
      const nextLastLifeRest =
        nextLives >= user.maxLives
          ? new Date(nowMs)
          : new Date(lastRestMs + restoredLives * LIFE_REGEN_MS);

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          lives: nextLives,
          lastLifeRest: nextLastLifeRest,
        },
      });
    }
  }

  return user;
}

export function getNextLifeAt(
  user: Pick<User, "lives" | "maxLives" | "lastLifeRest">
): string | null {
  if (user.lives >= user.maxLives) {
    return null;
  }
  return new Date(user.lastLifeRest.getTime() + LIFE_REGEN_MS).toISOString();
}
