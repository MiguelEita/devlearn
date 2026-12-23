import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";

const REVIEW_XP_BONUS = 10;
const REVIEW_COINS_BONUS = 10;

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const rows = await prisma.userMistake.findMany({
      where: { userId: user.id, resolved: false },
      orderBy: [{ wrongCount: "desc" }, { lastWrongAt: "desc" }],
      take: 30,
      include: {
        lesson: {
          include: {
            module: {
              include: {
                track: { select: { id: true, title: true, slug: true } },
              },
            },
          },
        },
      },
    });

    const mistakes = rows.map((row) => {
      const pub = toPublicLessonContent(parseLessonContent(row.lesson.content));
      return {
        id: row.id,
        lessonId: row.lessonId,
        lessonTitle: row.lesson.title,
        trackTitle: row.lesson.module.track.title,
        wrongCount: row.wrongCount,
        lastWrongAt: row.lastWrongAt.toISOString(),
        summary: pub.theory.summary,
        challenge: pub.challenge,
      };
    });

    return NextResponse.json({ mistakes });
  } catch (error) {
    console.error("Erro em GET /api/mistakes:", error);
    return NextResponse.json(
      { error: "Erro ao carregar seu Caderno de Erros." },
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
      lessonId?: unknown;
      selectedIndex?: unknown;
    } | null;

    const lessonId = typeof body?.lessonId === "string" ? body.lessonId.trim() : "";
    const selectedIndex =
      typeof body?.selectedIndex === "number" && Number.isInteger(body.selectedIndex)
        ? body.selectedIndex
        : -1;

    if (!lessonId || selectedIndex < 0) {
      return NextResponse.json({ error: "Parâmetros inválidos." }, { status: 400 });
    }

    const mistake = await prisma.userMistake.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      include: { lesson: true },
    });

    if (!mistake) {
      return NextResponse.json(
        { error: "Esta questão não está no seu Caderno de Erros." },
        { status: 404 }
      );
    }

    const parsed = parseLessonContent(mistake.lesson.content);
    const { challenge } = parsed;

    if (selectedIndex >= challenge.options.length) {
      return NextResponse.json({ error: "Alternativa inválida." }, { status: 400 });
    }

    const isCorrect = selectedIndex === challenge.correctIndex;
    if (!isCorrect) {
      await prisma.userMistake.update({
        where: { id: mistake.id },
        data: { wrongCount: { increment: 1 }, lastWrongAt: new Date() },
      });
      return NextResponse.json({
        correct: false,
        explanation:
          "Ainda não foi dessa vez — no Caderno de Erros você não perde vidas! Revise o resumo e tente novamente.",
        xpEarned: 0,
        coinsEarned: 0,
      });
    }

    const now = new Date();
    const reward = await prisma.$transaction(async (tx) => {
      // Lock atômico: só premia se ainda estava resolved === false
      const updated = await tx.userMistake.updateMany({
        where: { id: mistake.id, userId: user.id, resolved: false },
        data: { resolved: true, resolvedAt: now },
      });

      if (updated.count === 1) {
        await tx.user.update({
          where: { id: user.id },
          data: {
            xp: { increment: REVIEW_XP_BONUS },
            weeklyXp: { increment: REVIEW_XP_BONUS },
            coins: { increment: REVIEW_COINS_BONUS },
          },
        });
        return { xpEarned: REVIEW_XP_BONUS, coinsEarned: REVIEW_COINS_BONUS };
      }

      return { xpEarned: 0, coinsEarned: 0 };
    });

    revalidatePath("/review");
    revalidatePath("/");
    revalidatePath("/profile");

    return NextResponse.json({
      correct: true,
      explanation: challenge.explanation,
      xpEarned: reward.xpEarned,
      coinsEarned: reward.coinsEarned,
    });
  } catch (error) {
    console.error("Erro em POST /api/mistakes:", error);
    return NextResponse.json(
      { error: "Erro ao validar revisão de erro." },
      { status: 500 }
    );
  }
}
