import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import type { User } from "@prisma/client";

export const DEFAULT_USER_EMAIL = "dev@plataforma.com";
export const LIFE_REGEN_MINUTES = 30;
const LIFE_REGEN_MS = LIFE_REGEN_MINUTES * 60 * 1000;

export async function getCurrentUser(): Promise<User | null> {
  let activeUserId: string | null = null;

  try {
    const cookieStore = await cookies();
    const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawSession) {
      activeUserId = verifySessionToken(rawSession);
    }
  } catch {
    return null;
  }

  if (!activeUserId) {
    return null;
  }

  let user = await prisma.user.findUnique({
    where: { id: activeUserId },
  });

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
