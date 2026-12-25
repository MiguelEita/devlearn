import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import {
  evaluateCodeInputAnswer,
  getLessonActivities,
  parseLessonContent,
  type LessonActivity,
} from "@/lib/lesson-content";
import { calculateUserStreak } from "@/lib/streak";

interface SubmittedAnswer {
  selectedIndex?: unknown;
  codeAnswer?: unknown;
}

function gradeActivity(
  activity: LessonActivity,
  answer: SubmittedAnswer
): { valid: boolean; correct: boolean; error?: string } {
  if (activity.type === "code-input") {
    if (typeof answer.codeAnswer !== "string") {
      return { valid: false, correct: false, error: "Informe o código na resposta." };
    }
    if (answer.codeAnswer.trim().length === 0) {
      return { valid: false, correct: false, error: "Digite seu código antes de verificar." };
    }
    return {
      valid: true,
      correct: evaluateCodeInputAnswer(answer.codeAnswer, activity),
    };
  }

  if (typeof answer.selectedIndex !== "number" || !Number.isInteger(answer.selectedIndex)) {
    return { valid: false, correct: false, error: "Alternativa selecionada inválida." };
  }
  if (answer.selectedIndex < 0 || answer.selectedIndex >= activity.options.length) {
    return { valid: false, correct: false, error: "Alternativa fora do intervalo." };
  }
  return {
    valid: true,
    correct: answer.selectedIndex === activity.correctIndex,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      lessonId?: unknown;
      mode?: unknown;
      activityIndex?: unknown;
      selectedIndex?: unknown;
      codeAnswer?: unknown;
      answers?: unknown;
    } | null;

    if (!body || typeof body.lessonId !== "string" || body.lessonId.trim().length === 0) {
      return NextResponse.json(
        { error: "Parâmetros inválidos. Informe lessonId." },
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
    const activities = getLessonActivities(content);
    const mode =
      body.mode === "check-step" || body.mode === "finalize" ? body.mode : "legacy";

    async function handleWrongAnswer(customMessage?: string, extra?: Record<string, unknown>) {
      const shouldResetTimer = user!.lives === user!.maxLives;
      await Promise.all([
        prisma.user.updateMany({
          where: {
            id: user!.id,
            lives: { gt: 0 },
          },
          data: {
            lives: { decrement: 1 },
            ...(shouldResetTimer ? { lastLifeRest: new Date() } : {}),
          },
        }),
        prisma.userMistake.upsert({
          where: { userId_lessonId: { userId: user!.id, lessonId: lesson!.id } },
          update: {
            wrongCount: { increment: 1 },
            resolved: false,
            lastWrongAt: new Date(),
          },
          create: {
            userId: user!.id,
            lessonId: lesson!.id,
            wrongCount: 1,
            resolved: false,
          },
        }),
      ]);

      const updatedUser = (await prisma.user.findUnique({ where: { id: user!.id } })) ?? user!;

      revalidatePath("/");
      revalidatePath(`/lesson/${lesson!.id}`);

      return NextResponse.json({
        correct: false,
        lessonCompleted: false,
        livesRemaining: updatedUser.lives,
        blocked: updatedUser.lives <= 0,
        nextLifeAt: getNextLifeAt(updatedUser),
        explanation:
          customMessage ??
          "Resposta incorreta! Você perdeu 1 vida. Revise os conceitos acima e tente novamente.",
        user: {
          xp: updatedUser.xp,
          streak: updatedUser.streak,
          lives: updatedUser.lives,
          maxLives: updatedUser.maxLives,
        },
        ...extra,
      });
    }

    // MODO 1: Verificar 1 atividade individual (sem concluir a lição ainda)
    if (mode === "check-step") {
      if (
        typeof body.activityIndex !== "number" ||
        !Number.isInteger(body.activityIndex) ||
        body.activityIndex < 0 ||
        body.activityIndex >= activities.length
      ) {
        return NextResponse.json({ error: "Índice de atividade inválido." }, { status: 400 });
      }

      const activity = activities[body.activityIndex];
      const graded = gradeActivity(activity, {
        selectedIndex: body.selectedIndex,
        codeAnswer: body.codeAnswer,
      });
      if (!graded.valid) {
        return NextResponse.json({ error: graded.error }, { status: 400 });
      }

      if (!graded.correct) {
        return handleWrongAnswer(
          activity.type === "code-input"
            ? "Seu código ainda não bate com o esperado (-1 vida). Revise a sintaxe, a dica e os exemplos da lição e tente novamente!"
            : undefined,
          { activityIndex: body.activityIndex }
        );
      }

      return NextResponse.json({
        correct: true,
        lessonCompleted: false,
        activityIndex: body.activityIndex,
        explanation: activity.explanation,
        ...(activity.type === "code-input"
          ? { sampleSolution: activity.sampleSolution ?? activity.acceptedAnswers[0] }
          : { correctIndex: activity.correctIndex }),
        user: {
          xp: user.xp,
          streak: user.streak,
          lives: user.lives,
          maxLives: user.maxLives,
        },
      });
    }

    // MODO 2: Finalizar lição (valida TODAS as atividades no servidor antes de liberar XP/progresso)
    let finalActivity: LessonActivity = activities[activities.length - 1];

    if (mode === "finalize") {
      if (!Array.isArray(body.answers) || body.answers.length !== activities.length) {
        return NextResponse.json(
          {
            error: `Envie as respostas de todas as ${activities.length} atividades para concluir a lição.`,
          },
          { status: 400 }
        );
      }

      for (let i = 0; i < activities.length; i++) {
        const act = activities[i];
        const rawAns = body.answers[i] as SubmittedAnswer | null | undefined;
        if (!rawAns || typeof rawAns !== "object") {
          return NextResponse.json(
            { error: `Resposta ausente para a atividade ${i + 1}.` },
            { status: 400 }
          );
        }
        const graded = gradeActivity(act, rawAns);
        if (!graded.valid) {
          return NextResponse.json({ error: graded.error }, { status: 400 });
        }
        if (!graded.correct) {
          return handleWrongAnswer(
            act.type === "code-input"
              ? "Seu código ainda não bate com o esperado (-1 vida). Revise a sintaxe, a dica e os exemplos da lição e tente novamente!"
              : undefined,
            { failedIndex: i }
          );
        }
      }
    } else {
      // MODO LEGADO: aceito apenas para lições com 1 atividade
      if (activities.length > 1) {
        return NextResponse.json(
          { error: "Esta lição possui múltiplas atividades. Complete todas as etapas." },
          { status: 400 }
        );
      }
      finalActivity = activities[0];
      const graded = gradeActivity(finalActivity, {
        selectedIndex: body.selectedIndex,
        codeAnswer: body.codeAnswer,
      });
      if (!graded.valid) {
        return NextResponse.json({ error: graded.error }, { status: 400 });
      }
      if (!graded.correct) {
        return handleWrongAnswer();
      }
    }

    // Todas as atividades validadas com sucesso -> concluir lição atomicamente!
    const now = new Date();
    const result = await prisma.$transaction(async (tx) => {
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
      const coinsEarned = newlyCompleted ? 15 : 0;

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
            coins: { increment: coinsEarned },
            streak: nextStreak,
          },
        });
        return { updatedUser, xpEarned, coinsEarned, alreadyCompleted };
      }

      const freshUser = (await tx.user.findUnique({ where: { id: user.id } })) ?? user;
      return { updatedUser: freshUser, xpEarned: 0, coinsEarned: 0, alreadyCompleted };
    });

    revalidatePath("/");
    revalidatePath(`/lesson/${lesson.id}`);
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    return NextResponse.json({
      correct: true,
      lessonCompleted: true,
      alreadyCompleted: result.alreadyCompleted,
      xpEarned: result.xpEarned,
      coinsEarned: result.coinsEarned,
      ...(finalActivity.type === "code-input"
        ? {
            sampleSolution:
              finalActivity.sampleSolution ?? finalActivity.acceptedAnswers[0],
          }
        : { correctIndex: finalActivity.correctIndex }),
      explanation: finalActivity.explanation,
      user: {
        xp: result.updatedUser.xp,
        streak: result.updatedUser.streak,
        lives: result.updatedUser.lives,
        maxLives: result.updatedUser.maxLives,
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
