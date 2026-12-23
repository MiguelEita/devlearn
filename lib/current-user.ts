import { cache } from "react";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { calculateUserStreak } from "@/lib/streak";
import { isAdminEmail } from "@/lib/site-config";
import { Role, type User } from "@prisma/client";

export const DEFAULT_USER_EMAIL = "dev@plataforma.com";
export const LIFE_REGEN_MINUTES = 30;
const LIFE_REGEN_MS = LIFE_REGEN_MINUTES * 60 * 1000;

async function loadCurrentUser(): Promise<User | null> {
  let activeUserId: string | null = null;

  try {
    const cookieStore = await cookies();
    const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawSession) {
      activeUserId = verifySessionToken(rawSession);
    }
  } catch (err) {
    // Propaga sinais internos de bailout do Next.js 16 (cacheComponents / dynamic rendering)
    unstable_rethrow(err);
    return null;
  }

  if (!activeUserId) {
    return null;
  }

  let user = await prisma.user.findUnique({
    where: { id: activeUserId },
  });

  if (!user || user.isBanned) {
    return null;
  }

  // Só promove automaticamente por e-mail se a conta foi verificada via Google OAuth
  if (user.role !== Role.ADMIN && user.googleId && isAdminEmail(user.email)) {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: Role.ADMIN },
    });
    user = { ...user, role: Role.ADMIN };
  }

  // Regeneração atômica de vidas (protegida contra race condition entre requests simultâneos)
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

      const updated = await prisma.user.updateMany({
        where: {
          id: user.id,
          lives: user.lives,
          lastLifeRest: user.lastLifeRest,
        },
        data: {
          lives: nextLives,
          lastLifeRest: nextLastLifeRest,
        },
      });

      if (updated.count > 0) {
        user = {
          ...user,
          lives: nextLives,
          lastLifeRest: nextLastLifeRest,
        };
      } else {
        const fresh = await prisma.user.findUnique({ where: { id: user.id } });
        if (fresh) user = fresh;
      }
    }
  }

  // Sincronização determinística da ofensiva com base nas datas reais de conclusão (fuso Brasil)
  const effectiveStreak = await calculateUserStreak(prisma, user.id);
  if (effectiveStreak !== user.streak) {
    await prisma.user.updateMany({
      where: {
        id: user.id,
        streak: user.streak,
      },
      data: {
        streak: effectiveStreak,
      },
    });
    user = {
      ...user,
      streak: effectiveStreak,
    };
  }

  return user;
}

export const getCurrentUser = cache(loadCurrentUser);

export function getNextLifeAt(
  user: Pick<User, "lives" | "maxLives" | "lastLifeRest">
): string | null {
  if (user.lives >= user.maxLives) {
    return null;
  }
  return new Date(user.lastLifeRest.getTime() + LIFE_REGEN_MS).toISOString();
}
