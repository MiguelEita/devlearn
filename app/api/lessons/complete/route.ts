import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent } from "@/lib/lesson-content";

function toDayIndex(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) /
      (24 * 60 * 60 * 1000)
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      lessonId?: unknown;
      selectedIndex?: unknown;
    } | null;

    if (
      !body ||
      typeof body.lessonId !== "string" ||
      body.lessonId.trim().length === 0 ||
      typeof body.selectedIndex !== "number" ||
      !Number.isInteger(body.selectedIndex)
    ) {
      return NextResponse.json(
        { error: "Parâmetros inválidos. Informe lessonId e selectedIndex." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Usuário inicial não encontrado. Execute o seed do banco de dados." },
        { status: 404 }
      );
    }

    if (user.lives <= 0) {
      return NextResponse.json(
        {
          error: "NO_LIVES",
          message:
            "Você está sem vidas no momento! Aguarde a recuperação ou restaure suas vidas para tentar novamente.",
          blocked: true,
          nextLifeAt: getNextLifeAt(user),
          user: {
            xp: user.xp,
            streak: user.streak,
            lives: user.lives,
            maxLives: user.maxLives,
          },
        },
        { status: 403 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: body.lessonId },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lição não encontrada." }, { status: 404 });
    }

    const content = parseLessonContent(lesson.content);
    const { challenge } = content;

    if (body.selectedIndex < 0 || body.selectedIndex >= challenge.options.length) {
      return NextResponse.json({ error: "Alternativa selecionada inválida." }, { status: 400 });
    }

    const isCorrect = body.selectedIndex === challenge.correctIndex;

    if (isCorrect) {
      const now = new Date();

      const result = await prisma.$transaction(async (tx) => {
        const existingProgress = await tx.userProgress.findUnique({
          where: {
            userId_lessonId: {
              userId: user.id,
              lessonId: lesson.id,
            },
          },
        });

        const alreadyCompleted = Boolean(existingProgress?.completed);

        const latestCompletion = await tx.userProgress.findFirst({
          where: {
            userId: user.id,
            completed: true,
            completedAt: { not: null },
          },
          orderBy: { completedAt: "desc" },
        });

        await tx.userProgress.upsert({
          where: {
            userId_lessonId: {
              userId: user.id,
              lessonId: lesson.id,
            },
          },
          update: {
            completed: true,
            completedAt: existingProgress?.completedAt ?? now,
          },
          create: {
            userId: user.id,
            lessonId: lesson.id,
            completed: true,
            completedAt: now,
          },
        });

        let xpEarned = 0;
        let nextStreak = user.streak;

        if (!alreadyCompleted) {
          xpEarned = lesson.xpReward;
          const todayIdx = toDayIndex(now);
          const lastIdx = latestCompletion?.completedAt
            ? toDayIndex(latestCompletion.completedAt)
            : null;

          if (lastIdx === null) {
            nextStreak = Math.max(1, user.streak + 1);
          } else if (todayIdx === lastIdx) {
            nextStreak = Math.max(1, user.streak);
          } else if (todayIdx - lastIdx === 1) {
            nextStreak = user.streak + 1;
          } else {
            nextStreak = 1;
          }
        }

        const updatedUser =
          !alreadyCompleted
            ? await tx.user.update({
                where: { id: user.id },
                data: {
                  xp: { increment: xpEarned },
                  weeklyXp: { increment: xpEarned },
                  streak: nextStreak,
                },
              })
            : user;

        return { updatedUser, xpEarned, alreadyCompleted };
      });

      revalidatePath("/");
      revalidatePath(`/lesson/${lesson.id}`);
      revalidatePath("/leaderboard");
      revalidatePath("/profile");

      return NextResponse.json({
        correct: true,
        alreadyCompleted: result.alreadyCompleted,
        xpEarned: result.xpEarned,
        correctIndex: challenge.correctIndex,
        explanation: challenge.explanation,
        user: {
          xp: result.updatedUser.xp,
          streak: result.updatedUser.streak,
          lives: result.updatedUser.lives,
          maxLives: result.updatedUser.maxLives,
        },
      });
    }

    // Resposta incorreta -> desconta 1 vida
    const nextLives = Math.max(0, user.lives - 1);
    const shouldResetTimer = user.lives === user.maxLives;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lives: nextLives,
        ...(shouldResetTimer ? { lastLifeRest: new Date() } : {}),
      },
    });

    revalidatePath("/");
    revalidatePath(`/lesson/${lesson.id}`);

    return NextResponse.json({
      correct: false,
      livesRemaining: updatedUser.lives,
      blocked: updatedUser.lives <= 0,
      nextLifeAt: getNextLifeAt(updatedUser),
      explanation:
        "Resposta incorreta! Você perdeu 1 vida. Revise os conceitos acima e tente novamente.",
      user: {
        xp: updatedUser.xp,
        streak: updatedUser.streak,
        lives: updatedUser.lives,
        maxLives: updatedUser.maxLives,
      },
    });
  } catch (error) {
    console.error("Erro em POST /api/lessons/complete:", error);
    return NextResponse.json(
      { error: "Erro interno ao validar resposta da lição." },
      { status: 500 }
    );
  }
}
