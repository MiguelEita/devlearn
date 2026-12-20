import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Difficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";

export async function GET() {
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

    return NextResponse.json({
      full: false,
      isReviewFromCompleted: completedProgress.length > 0,
      lessonId: picked.id,
      lessonTitle: picked.title,
      trackTitle: picked.module.track.title,
      challenge: publicContent.challenge,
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
    } | null;

    if (
      !body ||
      typeof body.lessonId !== "string" ||
      typeof body.selectedIndex !== "number" ||
      !Number.isInteger(body.selectedIndex)
    ) {
      return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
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
        user: {
          lives: user.lives,
          maxLives: user.maxLives,
        },
      });
    }

    const nextLives = Math.min(user.maxLives, user.lives + 1);
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lives: nextLives,
        lastLifeRest: new Date(),
      },
    });

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath(`/lesson/${lesson.id}`);
    revalidatePath("/profile");

    return NextResponse.json({
      correct: true,
      lifeEarned: nextLives > user.lives,
      explanation: challenge.explanation,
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
