import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Difficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";

const PRACTICE_TTL_MS = 15 * 60 * 1000;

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
        where: {
          difficulty: Difficulty.EASY,
          module: { track: { isAiGenerated: false } },
        },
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

    // Emite uma sessão de revisão de USO ÚNICO no banco (elimina replay attack e brute-force)
    const session = await prisma.practiceSession.create({
      data: {
        userId: user.id,
        lessonId: picked.id,
        expiresAt: new Date(Date.now() + PRACTICE_TTL_MS),
      },
      select: { id: true },
    });

    return NextResponse.json({
      full: false,
      isReviewFromCompleted: completedProgress.length > 0,
      lessonId: picked.id,
      challengeToken: session.id,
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

    const sessionId = body.challengeToken.trim();
    const lessonId = body.lessonId.trim();
    const now = new Date();

    // Consumo ATÔMICO de uso único — tanto acerto quanto erro consomem esta sessão
    const consumed = await prisma.practiceSession.updateMany({
      where: {
        id: sessionId,
        userId: user.id,
        lessonId,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      data: {
        consumedAt: now,
      },
    });

    if (consumed.count !== 1) {
      return NextResponse.json(
        {
          error:
            "Esta questão de revisão já foi usada ou expirou. Clique em 'Trocar pergunta' para carregar outra!",
        },
        { status: 409 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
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
          "Ainda não foi dessa vez — mas fique tranquilo, o modo revisão não desconta vidas! Clique em 'Trocar pergunta' para tentar outra.",
        nextLifeAt: getNextLifeAt(user),
        user: {
          lives: user.lives,
          maxLives: user.maxLives,
        },
      });
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const fresh = await tx.user.findUnique({ where: { id: user.id } });
      if (!fresh) return { lifeEarned: false, updatedUser: user };

      if (fresh.lives >= fresh.maxLives) {
        return { lifeEarned: false, updatedUser: fresh };
      }

      const nextLives = Math.min(fresh.maxLives, fresh.lives + 1);
      const updated = await tx.user.updateMany({
        where: {
          id: user.id,
          lives: fresh.lives,
        },
        data: {
          lives: nextLives,
          ...(nextLives >= fresh.maxLives ? { lastLifeRest: now } : {}),
        },
      });

      const after = (await tx.user.findUnique({ where: { id: user.id } })) ?? fresh;
      return { lifeEarned: updated.count === 1, updatedUser: after };
    });

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath(`/lesson/${lesson.id}`);
    revalidatePath("/profile");

    return NextResponse.json({
      correct: true,
      lifeEarned: txResult.lifeEarned,
      explanation: challenge.explanation,
      nextLifeAt: getNextLifeAt(txResult.updatedUser),
      user: {
        lives: txResult.updatedUser.lives,
        maxLives: txResult.updatedUser.maxLives,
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
