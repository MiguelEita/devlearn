import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent } from "@/lib/lesson-content";
import { calculateUserStreak } from "@/lib/streak";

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
        { error: "Você precisa estar autenticado para enviar respostas." },
        { status: 401 }
      );
    }

    if (user.lives <= 0) {
      return NextResponse.json(
        {
          error: "NO_LIVES",
          message:
            "Você está sem vidas no momento! Aguarde a recuperação ou pratique uma revisão para ganhar +1 vida.",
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
      include: {
        module: { select: { trackId: true } },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lição não encontrada." }, { status: 404 });
    }

    // Respeita a trava server-side de 1 trilha ativa por vez
    if (user.activeTrackId && user.activeTrackId !== lesson.module.trackId) {
      return NextResponse.json(
        {
          error:
            "Você já está em outra trilha ativa. Saia da trilha atual antes de responder lições de outra trilha.",
        },
        { status: 403 }
      );
    }

    if (!user.activeTrackId) {
      await prisma.user.updateMany({
        where: { id: user.id, activeTrackId: null },
        data: { activeTrackId: lesson.module.trackId },
      });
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
        // Inserção atômica protegida contra requisições simultâneas (evita XP duplicado)
        const inserted = await tx.userProgress.createMany({
          data: [
            {
              userId: user.id,
              lessonId: lesson.id,
              completed: true,
              completedAt: now,
            },
          ],
          skipDuplicates: true,
        });

        let newlyCompleted = inserted.count === 1;

        if (!newlyCompleted) {
          const marked = await tx.userProgress.updateMany({
            where: {
              userId: user.id,
              lessonId: lesson.id,
              completed: false,
            },
            data: {
              completed: true,
              completedAt: now,
            },
          });
          newlyCompleted = marked.count === 1;
        }

        const alreadyCompleted = !newlyCompleted;
        const xpEarned = newlyCompleted ? lesson.xpReward : 0;

        if (newlyCompleted) {
          const nextStreak = await calculateUserStreak(tx, user.id, [], now);
          await tx.userMistake.updateMany({
            where: { userId: user.id, lessonId: lesson.id, resolved: false },
            data: { resolved: true, resolvedAt: now },
          });
          const updatedUser = await tx.user.update({
            where: { id: user.id },
            data: {
              xp: { increment: xpEarned },
              weeklyXp: { increment: xpEarned },
              coins: { increment: 15 },
              streak: nextStreak,
            },
          });
          return { updatedUser, xpEarned, alreadyCompleted };
        }

        const freshUser = (await tx.user.findUnique({ where: { id: user.id } })) ?? user;
        return { updatedUser: freshUser, xpEarned: 0, alreadyCompleted };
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

    // Resposta incorreta -> desconta 1 vida atomicamente e salva no Caderno de Erros
    const shouldResetTimer = user.lives === user.maxLives;
    await Promise.all([
      prisma.user.updateMany({
        where: {
          id: user.id,
          lives: { gt: 0 },
        },
        data: {
          lives: { decrement: 1 },
          ...(shouldResetTimer ? { lastLifeRest: new Date() } : {}),
        },
      }),
      prisma.userMistake.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        update: {
          wrongCount: { increment: 1 },
          resolved: false,
          lastWrongAt: new Date(),
        },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          wrongCount: 1,
          resolved: false,
        },
      }),
    ]);

    const updatedUser = (await prisma.user.findUnique({ where: { id: user.id } })) ?? user;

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
