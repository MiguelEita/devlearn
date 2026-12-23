import { NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  DAILY_CHALLENGE_XP,
  getDailyChallengeForDate,
  getTodayDateKey,
  toPublicDailyChallenge,
} from "@/lib/daily-challenges";
import { calculateUserStreak } from "@/lib/streak";

const MIN_ELAPSED_MS = 1_500;
const MAX_ELAPSED_MS = 600_000;

async function fetchTodayLeaderboard(dateKey: string) {
  const rows = await prisma.dailyChallengeAttempt.findMany({
    where: {
      dateKey,
      correct: true,
      user: { isBanned: false },
    },
    orderBy: [{ timeMs: "asc" }, { createdAt: "asc" }],
    take: 10,
    select: {
      id: true,
      timeMs: true,
      xpEarned: true,
      user: {
        select: {
          id: true,
          username: true,
          name: true,
          avatarUrl: true,
          avatarColor: true,
          avatarIcon: true,
        },
      },
    },
  });

  return rows.map((r, idx) => ({
    rank: idx + 1,
    userId: r.user.id,
    username: r.user.username,
    name: r.user.name,
    avatarUrl: r.user.avatarUrl,
    avatarColor: r.user.avatarColor,
    avatarIcon: r.user.avatarIcon,
    timeMs: r.timeMs,
    xpEarned: r.xpEarned,
  }));
}

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const dateKey = getTodayDateKey();
    const challenge = getDailyChallengeForDate(dateKey);

    const [attempt, leaderboard, totalAttemptsCount] = await Promise.all([
      prisma.dailyChallengeAttempt.findUnique({
        where: { userId_dateKey: { userId: user.id, dateKey } },
      }),
      fetchTodayLeaderboard(dateKey),
      prisma.dailyChallengeAttempt.count({ where: { dateKey } }),
    ]);

    // Grava o timestamp da PRIMEIRA visualização do dia no banco (impede reset de cronômetro)
    let sessionId: string | null = null;
    if (!attempt) {
      await prisma.dailyChallengeSession.createMany({
        data: [
          {
            userId: user.id,
            dateKey,
            challengeId: challenge.id,
            startedAt: new Date(),
          },
        ],
        skipDuplicates: true,
      });
      const session = await prisma.dailyChallengeSession.findUnique({
        where: { userId_dateKey: { userId: user.id, dateKey } },
        select: { id: true },
      });
      sessionId = session?.id ?? null;
    }

    return NextResponse.json({
      dateKey,
      xpReward: DAILY_CHALLENGE_XP,
      challenge: toPublicDailyChallenge(challenge),
      startToken: sessionId,
      totalParticipants: totalAttemptsCount,
      attempt: attempt
        ? {
            selectedIndex: attempt.selectedIndex,
            correct: attempt.correct,
            timeMs: attempt.timeMs,
            xpEarned: attempt.xpEarned,
            correctIndex: challenge.correctIndex,
            explanation: challenge.explanation,
          }
        : null,
      leaderboard,
    });
  } catch (error) {
    console.error("Erro em GET /api/daily-challenge:", error);
    return NextResponse.json(
      { error: "Erro ao carregar o Bug do Dia." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      selectedIndex?: unknown;
      startToken?: unknown;
    } | null;

    const selectedIndex =
      typeof body?.selectedIndex === "number" && Number.isInteger(body.selectedIndex)
        ? body.selectedIndex
        : -1;
    const sessionId =
      typeof body?.startToken === "string" ? body.startToken.trim() : "";

    if (selectedIndex < 0 || selectedIndex > 3) {
      return NextResponse.json(
        { error: "Selecione uma alternativa válida (0 a 3)." },
        { status: 400 }
      );
    }

    const now = new Date();
    const dateKey = getTodayDateKey(now);
    const challenge = getDailyChallengeForDate(dateKey);

    // Tempo medido estritamente a partir da primeira abertura persistida no banco
    const session = await prisma.dailyChallengeSession.findUnique({
      where: { userId_dateKey: { userId: user.id, dateKey } },
    });

    if (!session || (sessionId && session.id !== sessionId)) {
      return NextResponse.json(
        { error: "Abra o Bug do Dia antes de enviar sua resposta." },
        { status: 400 }
      );
    }

    const rawElapsedMs = now.getTime() - session.startedAt.getTime();
    const timeMs = Math.min(MAX_ELAPSED_MS, Math.max(MIN_ELAPSED_MS, rawElapsedMs));
    const isCorrect = selectedIndex === challenge.correctIndex;
    const xpEarned = isCorrect ? DAILY_CHALLENGE_XP : 0;

    const txResult = await prisma.$transaction(async (tx) => {
      const inserted = await tx.dailyChallengeAttempt.createMany({
        data: [
          {
            userId: user.id,
            dateKey,
            challengeId: challenge.id,
            selectedIndex,
            correct: isCorrect,
            timeMs,
            xpEarned,
            createdAt: now,
          },
        ],
        skipDuplicates: true,
      });

      if (inserted.count !== 1) {
        return { duplicate: true as const };
      }

      if (isCorrect) {
        const nextStreak = await calculateUserStreak(tx, user.id, [now], now);
        const updatedUser = await tx.user.update({
          where: { id: user.id },
          data: {
            xp: { increment: xpEarned },
            weeklyXp: { increment: xpEarned },
            coins: { increment: 25 },
            streak: nextStreak,
          },
          select: { xp: true, weeklyXp: true, streak: true, coins: true },
        });
        return { duplicate: false as const, user: updatedUser };
      }

      return {
        duplicate: false as const,
        user: { xp: user.xp, weeklyXp: user.weeklyXp, streak: user.streak },
      };
    });

    if (txResult.duplicate) {
      return NextResponse.json(
        { error: "Você já respondeu o Bug do Dia de hoje! Volte amanhã para um novo desafio." },
        { status: 409 }
      );
    }

    const [leaderboard, totalParticipants] = await Promise.all([
      fetchTodayLeaderboard(dateKey),
      prisma.dailyChallengeAttempt.count({ where: { dateKey } }),
    ]);

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    return NextResponse.json({
      attempt: {
        selectedIndex,
        correct: isCorrect,
        timeMs,
        xpEarned,
        correctIndex: challenge.correctIndex,
        explanation: challenge.explanation,
      },
      user: txResult.user,
      totalParticipants,
      leaderboard,
    });
  } catch (error) {
    console.error("Erro em POST /api/daily-challenge:", error);
    return NextResponse.json(
      { error: "Erro ao validar resposta do Bug do Dia." },
      { status: 500 }
    );
  }
}
