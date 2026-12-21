import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Difficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";
import {
  signPracticeChallengeToken,
  verifyPracticeChallengeToken,
} from "@/lib/auth";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Faça login para praticar." }, { status: 401 });
    }

    if (user.lives >= user.maxLives) {
      return NextResponse.json(
        {
          full: true,
          message: "Suas vidas já estão cheias!",
          nextLifeAt: null,
          user: {
            lives: user.lives,
            maxLives: user.maxLives,
          },
        },
        { status: 200 }
      );
    }

    // 1. Prioriza lições já concluídas pelo usuário (revisão real estilo Duolingo)
    const completedProgress = await prisma.userProgress.findMany({
      where: { userId: user.id, completed: true },
      include: {
        lesson: {
          include: {
            module: {
              include: { track: { select: { title: true } } },
            },
          },
        },
      },
    });

    let candidates = completedProgress.map((p) => p.lesson);

    // 2. Fallback para quem ainda não concluiu nenhuma lição: lições EASY oficiais
    if (candidates.length === 0) {
      candidates = await prisma.lesson.findMany({
        where: { difficulty: Difficulty.EASY },
        take: 12,
        include: {
          module: {
            include: { track: { select: { title: true } } },
          },
        },
      });
    }

    if (candidates.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma questão de revisão disponível no momento." },
        { status: 404 }
      );
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const parsed = parseLessonContent(picked.content);
    const publicContent = toPublicLessonContent(parsed);
    const challengeToken = signPracticeChallengeToken(user.id, picked.id);

    return NextResponse.json({
      full: false,
      isReviewFromCompleted: completedProgress.length > 0,
      lessonId: picked.id,
      challengeToken,
      lessonTitle: picked.title,
      trackTitle: picked.module.track.title,
      challenge: publicContent.challenge,
      nextLifeAt: getNextLifeAt(user),
      user: {
        lives: user.lives,
        maxLives: user.maxLives,
      },
    });
  } catch (error) {
    console.error("Erro em GET /api/lives/practice:", error);
    return NextResponse.json(
      { error: "Erro ao carregar desafio de revisão." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      lessonId?: unknown;
      selectedIndex?: unknown;
      challengeToken?: unknown;
    } | null;

    if (
      !body ||
      typeof body.lessonId !== "string" ||
      typeof body.selectedIndex !== "number" ||
      !Number.isInteger(body.selectedIndex) ||
      typeof body.challengeToken !== "string"
    ) {
      return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    if (!verifyPracticeChallengeToken(body.challengeToken, user.id, body.lessonId)) {
      return NextResponse.json(
        { error: "Desafio de revisão expirado ou inválido. Carregue uma nova questão." },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: body.lessonId },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lição não encontrada." }, { status: 404 });
    }

    const parsed = parseLessonContent(lesson.content);
    const { challenge } = parsed;

    if (body.selectedIndex < 0 || body.selectedIndex >= challenge.options.length) {
      return NextResponse.json({ error: "Alternativa inválida." }, { status: 400 });
    }

    const isCorrect = body.selectedIndex === challenge.correctIndex;

    if (!isCorrect) {
      return NextResponse.json({
        correct: false,
        lifeEarned: false,
        explanation:
          "Ainda não foi dessa vez — mas fique tranquilo, o modo revisão não desconta vidas! Tente outra questão.",
        nextLifeAt: getNextLifeAt(user),
        user: {
          lives: user.lives,
          maxLives: user.maxLives,
        },
      });
    }

    // Se já estava cheio, não escreve no banco
    if (user.lives >= user.maxLives) {
      return NextResponse.json({
        correct: true,
        lifeEarned: false,
        explanation: challenge.explanation,
        nextLifeAt: null,
        user: {
          lives: user.lives,
          maxLives: user.maxLives,
        },
      });
    }

    // Preserva o tempo parcial de regeneração quando ainda não atingiu maxLives
    const willBeFull = user.lives + 1 >= user.maxLives;
    const updated = await prisma.user.updateMany({
      where: {
        id: user.id,
        lives: { lt: user.maxLives },
      },
      data: {
        lives: { increment: 1 },
        ...(willBeFull ? { lastLifeRest: new Date() } : {}),
      },
    });

    const updatedUser = (await prisma.user.findUnique({ where: { id: user.id } })) ?? user;

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath(`/lesson/${lesson.id}`);
    revalidatePath("/profile");

    return NextResponse.json({
      correct: true,
      lifeEarned: updated.count > 0,
      explanation: challenge.explanation,
      nextLifeAt: getNextLifeAt(updatedUser),
      user: {
        lives: updatedUser.lives,
        maxLives: updatedUser.maxLives,
      },
    });
  } catch (error) {
    console.error("Erro em POST /api/lives/practice:", error);
    return NextResponse.json(
      { error: "Erro ao validar resposta da revisão." },
      { status: 500 }
    );
  }
}
