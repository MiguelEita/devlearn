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

/**
 * Busca todas as datas de conclusão do usuário (lições + chamados) e retorna
 * a ofensiva exata atual no fuso America/Sao_Paulo.
 */
export async function calculateUserStreak(
  db: StreakDbClient,
  userId: string,
  extraDates: Date[] = [],
  now = new Date()
): Promise<number> {
  const [lessonDates, ticketDates, dailyBugDates] = await Promise.all([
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
  ]);

  const allDates: Date[] = [...extraDates];
  for (const row of lessonDates) {
    if (row.completedAt) allDates.push(row.completedAt);
  }
  for (const row of ticketDates) {
    allDates.push(row.completedAt);
  }
  for (const row of dailyBugDates) {
    allDates.push(row.createdAt);
  }

  return computeStreakFromDates(allDates, now);
}
