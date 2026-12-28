import type { Prisma, PrismaClient } from "@prisma/client";

export const BRAZIL_TIMEZONE = "America/Sao_Paulo";
const DAY_MS = 24 * 60 * 60 * 1000;

const BRAZIL_DATE_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BRAZIL_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
});

type StreakDbClient = PrismaClient | Prisma.TransactionClient;

export interface BrazilDateParts {
  year: number;
  month: number;
  day: number;
  weekdayShort: string;
}

export function getBrazilDateParts(date: Date): BrazilDateParts {
  const parts = BRAZIL_DATE_PARTS_FORMATTER.formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? date.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? date.getUTCMonth() + 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? date.getUTCDate());
  const weekdayShort = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  return { year, month, day, weekdayShort };
}

export function getBrazilDateKey(date: Date): string {
  const { year, month, day } = getBrazilDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getBrazilDayIndex(date: Date): number {
  const { year, month, day } = getBrazilDateParts(date);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
}

/**
 * Quantos dias faltam até a próxima segunda-feira 00:00 no fuso America/Sao_Paulo
 * (alinhado ao cron semanal `0 3 * * 1` em UTC).
 */
export function getDaysLeftInBrazilWeek(now = new Date()): number {
  const { weekdayShort } = getBrazilDateParts(now);
  const map: Record<string, number> = {
    Mon: 7,
    Tue: 6,
    Wed: 5,
    Thu: 4,
    Fri: 3,
    Sat: 2,
    Sun: 1,
  };
  return map[weekdayShort] ?? 7;
}

/**
 * Calcula a ofensiva (dias consecutivos) a partir das datas reais de conclusão
 * de lições e chamados, sempre no fuso horário do Brasil (America/Sao_Paulo).
 *
 * Regras:
 * - Sem nenhuma atividade: 0 dias.
 * - Múltiplas atividades no mesmo dia: conta apenas 1 dia.
 * - Se estudou hoje, conta de hoje para trás enquanto houver dias consecutivos.
 * - Se ainda não estudou hoje mas estudou ontem, preserva a ofensiva de ontem para trás.
 * - Se o último estudo foi anteontem ou antes: 0 dias (ofensiva zerada).
 */
export function computeStreakFromDates(dates: Date[], now = new Date()): number {
  if (dates.length === 0) return 0;

  const activeDays = new Set<number>();
  for (const d of dates) {
    activeDays.add(getBrazilDayIndex(d));
  }

  const todayIdx = getBrazilDayIndex(now);
  let cursor: number;
  if (activeDays.has(todayIdx)) {
    cursor = todayIdx;
  } else if (activeDays.has(todayIdx - 1)) {
    cursor = todayIdx - 1;
  } else {
    return 0;
  }

  let streak = 0;
  while (activeDays.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function getBrazilDateKeyFromDayIndex(dayIdx: number): string {
  const d = new Date(dayIdx * DAY_MS);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getDayIndexFromBrazilDateKey(dateKey: string): number | null {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
}

/**
 * Busca todas as datas de conclusão do usuário (lições + chamados + bug do dia + dias congelados)
 * e retorna a ofensiva exata atual no fuso America/Sao_Paulo.
 * Se o usuário faltou exatamente ontem e possui `streakFreezes > 0`, protege ontem automaticamente!
 */
export async function calculateUserStreak(
  db: StreakDbClient,
  userId: string,
  extraDates: Date[] = [],
  now = new Date()
): Promise<number> {
  const [lessonDates, ticketDates, dailyBugDates, freezeRows, userFreezeInfo] =
    await Promise.all([
      db.userProgress.findMany({
        where: {
          userId,
          completed: true,
          completedAt: { not: null },
        },
        select: { completedAt: true },
      }),
      db.ticketCompletion.findMany({
        where: { userId },
        select: { completedAt: true },
      }),
      db.dailyChallengeAttempt.findMany({
        where: { userId, correct: true },
        select: { createdAt: true },
      }),
      db.streakFreezeUsage.findMany({
        where: { userId },
        select: { dateKey: true },
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { streakFreezes: true },
      }),
    ]);

  const activeDayIndices = new Set<number>();
  for (const d of extraDates) activeDayIndices.add(getBrazilDayIndex(d));
  for (const row of lessonDates) {
    if (row.completedAt) activeDayIndices.add(getBrazilDayIndex(row.completedAt));
  }
  for (const row of ticketDates) {
    activeDayIndices.add(getBrazilDayIndex(row.completedAt));
  }
  for (const row of dailyBugDates) {
    activeDayIndices.add(getBrazilDayIndex(row.createdAt));
  }
  for (const row of freezeRows) {
    const idx = getDayIndexFromBrazilDateKey(row.dateKey);
    if (idx !== null) activeDayIndices.add(idx);
  }

  const todayIdx = getBrazilDayIndex(now);
  const yesterdayIdx = todayIdx - 1;
  const twoDaysAgoIdx = todayIdx - 2;

  // Ativação automática do Congelamento de Ofensiva se faltou exatamente ontem
  if (
    !activeDayIndices.has(yesterdayIdx) &&
    activeDayIndices.has(twoDaysAgoIdx) &&
    (userFreezeInfo?.streakFreezes ?? 0) > 0
  ) {
    const yesterdayKey = getBrazilDateKeyFromDayIndex(yesterdayIdx);
    const consumed = await db.user.updateMany({
      where: { id: userId, streakFreezes: { gt: 0 } },
      data: { streakFreezes: { decrement: 1 } },
    });
    if (consumed.count === 1) {
      await db.streakFreezeUsage.createMany({
        data: [{ userId, dateKey: yesterdayKey }],
        skipDuplicates: true,
      });
      activeDayIndices.add(yesterdayIdx);
    }
  }

  let cursor: number;
  if (activeDayIndices.has(todayIdx)) {
    cursor = todayIdx;
  } else if (activeDayIndices.has(yesterdayIdx)) {
    cursor = yesterdayIdx;
  } else {
    return 0;
  }

  let streak = 0;
  while (activeDayIndices.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

/**
 * Calcula e sincroniza em lote (sem N+1) a ofensiva real atual de múltiplos usuários
 * no fuso horário de Brasília (America/Sao_Paulo).
 *
 * Garante que o Ranking, perfis públicos e o cron diário das 00:00 nunca mostrem
 * ofensiva antiga/congelada de usuários que passaram um dia inteiro sem completar
 * nenhuma lição, chamado ou Bug do Dia.
 */
export async function computeAndSyncStreaksForUsers(
  db: StreakDbClient,
  users: Array<{ id: string; streak: number; streakFreezes?: number }>,
  now = new Date()
): Promise<Map<string, number>> {
  const result = new Map<string, number>();
  if (users.length === 0) return result;

  const userIds = users.map((u) => u.id);
  const [lessonDates, ticketDates, dailyBugDates, freezeRows] = await Promise.all([
    db.userProgress.findMany({
      where: {
        userId: { in: userIds },
        completed: true,
        completedAt: { not: null },
      },
      select: { userId: true, completedAt: true },
    }),
    db.ticketCompletion.findMany({
      where: { userId: { in: userIds } },
      select: { userId: true, completedAt: true },
    }),
    db.dailyChallengeAttempt.findMany({
      where: { userId: { in: userIds }, correct: true },
      select: { userId: true, createdAt: true },
    }),
    db.streakFreezeUsage.findMany({
      where: { userId: { in: userIds } },
      select: { userId: true, dateKey: true },
    }),
  ]);

  const daysByUser = new Map<string, Set<number>>();
  const addDay = (uid: string, dayIdx: number) => {
    let set = daysByUser.get(uid);
    if (!set) {
      set = new Set<number>();
      daysByUser.set(uid, set);
    }
    set.add(dayIdx);
  };

  for (const row of lessonDates) {
    if (row.completedAt) addDay(row.userId, getBrazilDayIndex(row.completedAt));
  }
  for (const row of ticketDates) {
    addDay(row.userId, getBrazilDayIndex(row.completedAt));
  }
  for (const row of dailyBugDates) {
    addDay(row.userId, getBrazilDayIndex(row.createdAt));
  }
  for (const row of freezeRows) {
    const idx = getDayIndexFromBrazilDateKey(row.dateKey);
    if (idx !== null) addDay(row.userId, idx);
  }

  const todayIdx = getBrazilDayIndex(now);
  const yesterdayIdx = todayIdx - 1;
  const twoDaysAgoIdx = todayIdx - 2;
  const yesterdayKey = getBrazilDateKeyFromDayIndex(yesterdayIdx);

  const updates: Array<Promise<unknown>> = [];

  for (const u of users) {
    const activeDays = daysByUser.get(u.id) ?? new Set<number>();

    // Proteção automática de ontem caso possua Congelamento de Ofensiva
    if (
      !activeDays.has(yesterdayIdx) &&
      activeDays.has(twoDaysAgoIdx) &&
      (u.streakFreezes ?? 0) > 0
    ) {
      const consumed = await db.user.updateMany({
        where: { id: u.id, streakFreezes: { gt: 0 } },
        data: { streakFreezes: { decrement: 1 } },
      });
      if (consumed.count === 1) {
        await db.streakFreezeUsage.createMany({
          data: [{ userId: u.id, dateKey: yesterdayKey }],
          skipDuplicates: true,
        });
        activeDays.add(yesterdayIdx);
      }
    }

    let cursor: number | null = null;
    if (activeDays.has(todayIdx)) {
      cursor = todayIdx;
    } else if (activeDays.has(yesterdayIdx)) {
      cursor = yesterdayIdx;
    }

    let effectiveStreak = 0;
    if (cursor !== null) {
      while (activeDays.has(cursor)) {
        effectiveStreak += 1;
        cursor -= 1;
      }
    }

    result.set(u.id, effectiveStreak);

    if (effectiveStreak !== u.streak) {
      updates.push(
        db.user.updateMany({
          where: { id: u.id, streak: u.streak },
          data: { streak: effectiveStreak },
        })
      );
    }
  }

  if (updates.length > 0) {
    await Promise.all(updates);
  }

  return result;
}

/**
 * Calcula quanto XP o usuário ganhou hoje (America/Sao_Paulo) para a barra de Meta Diária.
 */
export async function getTodayEarnedXp(
  db: StreakDbClient,
  userId: string,
  now = new Date()
): Promise<number> {
  const todayKey = getBrazilDateKey(now);
  const since36h = new Date(now.getTime() - 36 * 60 * 60 * 1000);

  const [lessons, tickets, questClaims, bugAttempt] = await Promise.all([
    db.userProgress.findMany({
      where: { userId, completed: true, completedAt: { gte: since36h } },
      select: { completedAt: true, lesson: { select: { xpReward: true } } },
    }),
    db.ticketCompletion.findMany({
      where: { userId, completedAt: { gte: since36h } },
      select: { completedAt: true, xpEarned: true },
    }),
    db.dailyQuestClaim.findMany({
      where: { userId, dateKey: todayKey },
      select: { xpEarned: true },
    }),
    db.dailyChallengeAttempt.findUnique({
      where: { userId_dateKey: { userId, dateKey: todayKey } },
      select: { xpEarned: true },
    }),
  ]);

  let total = 0;
  for (const l of lessons) {
    if (l.completedAt && getBrazilDateKey(l.completedAt) === todayKey) {
      total += l.lesson.xpReward;
    }
  }
  for (const t of tickets) {
    if (getBrazilDateKey(t.completedAt) === todayKey) {
      total += t.xpEarned;
    }
  }
  for (const q of questClaims) total += q.xpEarned;
  if (bugAttempt) total += bugAttempt.xpEarned;
  return total;
}
