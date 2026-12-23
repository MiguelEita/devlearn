import type { Prisma, PrismaClient } from "@prisma/client";
import { getBrazilDateKey } from "@/lib/streak";

type DbClient = PrismaClient | Prisma.TransactionClient;

export interface DailyQuestStatus {
  id: "daily-lesson" | "daily-office" | "daily-social";
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  href: string;
  ctaLabel: string;
}

export const DAILY_QUEST_DEFINITIONS = [
  {
    id: "daily-lesson" as const,
    title: "Aquecimento de Código",
    description: "Conclua pelo menos 1 lição em qualquer trilha hoje.",
    xpReward: 25,
    target: 1,
    href: "/#trilhas",
    ctaLabel: "Ir às Trilhas",
  },
  {
    id: "daily-office" as const,
    title: "Deploy do Dia",
    description: "Entregue 1 chamado no Modo Escritório 2D hoje.",
    xpReward: 40,
    target: 1,
    href: "/office",
    ctaLabel: "Abrir Escritório",
  },
  {
    id: "daily-social" as const,
    title: "Comunidade & Arena",
    description: "Participe de 1 duelo X1, publique/comente ou faça o Bug do Dia hoje.",
    xpReward: 30,
    target: 1,
    href: "/duels",
    ctaLabel: "Ir para Arena X1",
  },
];

export type DailyQuestId = (typeof DAILY_QUEST_DEFINITIONS)[number]["id"];

export function isValidDailyQuestId(value: string): value is DailyQuestId {
  return DAILY_QUEST_DEFINITIONS.some((q) => q.id === value);
}

/**
 * Calcula o progresso real das 3 missões diárias do usuário no dia atual (America/Sao_Paulo).
 * Busca registros das últimas 36h e filtra estritamente por getBrazilDateKey(ts) === todayKey
 * para evitar qualquer erro de fuso horário ou horário de verão.
 */
export async function getDailyQuestsForUser(
  db: DbClient,
  userId: string,
  now = new Date()
): Promise<{ dateKey: string; quests: DailyQuestStatus[] }> {
  const todayKey = getBrazilDateKey(now);
  const since36h = new Date(now.getTime() - 36 * 60 * 60 * 1000);

  const [
    recentLessons,
    recentTickets,
    recentPosts,
    recentComments,
    recentDuels,
    todayBugAttempt,
    claims,
  ] = await Promise.all([
    db.userProgress.findMany({
      where: {
        userId,
        completed: true,
        completedAt: { gte: since36h },
      },
      select: { completedAt: true },
    }),
    db.ticketCompletion.findMany({
      where: {
        userId,
        completedAt: { gte: since36h },
      },
      select: { completedAt: true },
    }),
    db.post.findMany({
      where: {
        authorId: userId,
        createdAt: { gte: since36h },
      },
      select: { createdAt: true },
    }),
    db.comment.findMany({
      where: {
        authorId: userId,
        createdAt: { gte: since36h },
      },
      select: { createdAt: true },
    }),
    db.duel.findMany({
      where: {
        OR: [
          { challengerId: userId, challengerDoneAt: { gte: since36h } },
          { opponentId: userId, opponentDoneAt: { gte: since36h } },
        ],
      },
      select: {
        challengerId: true,
        opponentId: true,
        challengerDoneAt: true,
        opponentDoneAt: true,
      },
    }),
    db.dailyChallengeAttempt.findUnique({
      where: { userId_dateKey: { userId, dateKey: todayKey } },
      select: { id: true },
    }),
    db.dailyQuestClaim.findMany({
      where: { userId, dateKey: todayKey },
      select: { questId: true },
    }),
  ]);

  const lessonsToday = recentLessons.filter(
    (r) => r.completedAt && getBrazilDateKey(r.completedAt) === todayKey
  ).length;

  const ticketsToday = recentTickets.filter(
    (r) => getBrazilDateKey(r.completedAt) === todayKey
  ).length;

  const postsToday = recentPosts.filter(
    (r) => getBrazilDateKey(r.createdAt) === todayKey
  ).length;

  const commentsToday = recentComments.filter(
    (r) => getBrazilDateKey(r.createdAt) === todayKey
  ).length;

  const duelsToday = recentDuels.filter((d) => {
    if (d.challengerId === userId && d.challengerDoneAt) {
      if (getBrazilDateKey(d.challengerDoneAt) === todayKey) return true;
    }
    if (d.opponentId === userId && d.opponentDoneAt) {
      if (getBrazilDateKey(d.opponentDoneAt) === todayKey) return true;
    }
    return false;
  }).length;

  const socialToday =
    postsToday + commentsToday + duelsToday + (todayBugAttempt ? 1 : 0);

  const claimedSet = new Set(claims.map((c) => c.questId));

  const progressMap: Record<DailyQuestId, number> = {
    "daily-lesson": lessonsToday,
    "daily-office": ticketsToday,
    "daily-social": socialToday,
  };

  const quests: DailyQuestStatus[] = DAILY_QUEST_DEFINITIONS.map((def) => {
    const rawProgress = progressMap[def.id];
    const progress = Math.min(def.target, rawProgress);
    return {
      ...def,
      progress,
      completed: rawProgress >= def.target,
      claimed: claimedSet.has(def.id),
    };
  });

  return { dateKey: todayKey, quests };
}
