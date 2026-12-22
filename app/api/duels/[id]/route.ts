import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DuelStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";

function parseQuestionIds(raw: string): string[] {
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { id } = await context.params;
    const duel = await prisma.duel.findUnique({
      where: { id },
      include: {
        challenger: { select: { id: true, name: true, username: true } },
        opponent: { select: { id: true, name: true, username: true } },
      },
    });

    if (!duel) {
      return NextResponse.json({ error: "Duelo X1 não encontrado." }, { status: 404 });
    }
    if (duel.challengerId !== user.id && duel.opponentId !== user.id) {
      return NextResponse.json({ error: "Você não participa deste duelo." }, { status: 403 });
    }

    const qIds = parseQuestionIds(duel.questionIds);
    const lessons = await prisma.lesson.findMany({
      where: { id: { in: qIds } },
      include: {
        module: {
          include: { track: { select: { title: true } } },
        },
      },
    });

    const lessonMap = new Map(lessons.map((l) => [l.id, l]));
    const questions = qIds
      .map((lid) => lessonMap.get(lid))
      .filter((l): l is NonNullable<typeof l> => Boolean(l))
      .map((l) => {
        const publicContent = toPublicLessonContent(parseLessonContent(l.content));
        return {
          lessonId: l.id,
          lessonTitle: l.title,
          trackTitle: l.module.track.title,
          challenge: publicContent.challenge,
        };
      });

    const isChallenger = duel.challengerId === user.id;
    const alreadyPlayed = isChallenger
      ? Boolean(duel.challengerDoneAt)
      : Boolean(duel.opponentDoneAt);

    return NextResponse.json({
      duel: {
        id: duel.id,
        status: duel.status,
        trackSlug: duel.trackSlug,
        xpStake: duel.xpStake,
        challenger: duel.challenger,
        opponent: duel.opponent,
        alreadyPlayed,
      },
      questions,
    });
  } catch (error) {
    console.error("Erro em GET /api/duels/[id]:", error);
    return NextResponse.json({ error: "Erro ao carregar duelo X1." }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as {
      action?: unknown;
      answers?: unknown;
      timeMs?: unknown;
    } | null;

    const duel = await prisma.duel.findUnique({ where: { id } });
    if (!duel) {
      return NextResponse.json({ error: "Duelo não encontrado." }, { status: 404 });
    }

    const isChallenger = duel.challengerId === user.id;
    const isOpponent = duel.opponentId === user.id;
    if (!isChallenger && !isOpponent) {
      return NextResponse.json({ error: "Você não participa deste duelo." }, { status: 403 });
    }

    if (body?.action === "DECLINE") {
      if (!isOpponent || duel.status !== DuelStatus.PENDING) {
        return NextResponse.json(
          { error: "Apenas o desafiado pode recusar um X1 pendente." },
          { status: 400 }
        );
      }
      await prisma.duel.update({
        where: { id: duel.id },
        data: { status: DuelStatus.DECLINED },
      });
      revalidatePath("/duels");
      return NextResponse.json({ declined: true });
    }

    if (duel.status === DuelStatus.DECLINED || duel.status === DuelStatus.COMPLETED) {
      return NextResponse.json(
        { error: "Este duelo X1 já foi encerrado." },
        { status: 400 }
      );
    }

    if ((isChallenger && duel.challengerDoneAt) || (isOpponent && duel.opponentDoneAt)) {
      return NextResponse.json(
        { error: "Você já enviou sua rodada neste duelo X1." },
        { status: 409 }
      );
    }

    const qIds = parseQuestionIds(duel.questionIds);
    const answers = Array.isArray(body?.answers)
      ? body.answers.map((a) => (typeof a === "number" && Number.isInteger(a) ? a : -1))
      : [];

    if (answers.length !== qIds.length) {
      return NextResponse.json(
        { error: "Responda todas as questões antes de finalizar o X1." },
        { status: 400 }
      );
    }

    const rawTimeMs =
      typeof body?.timeMs === "number" && Number.isFinite(body.timeMs)
        ? Math.round(body.timeMs)
        : 60_000;
    const timeMs = Math.max(1_000, Math.min(3_600_000, rawTimeMs));

    const lessons = await prisma.lesson.findMany({
      where: { id: { in: qIds } },
      select: { id: true, title: true, content: true },
    });
    const lessonMap = new Map(lessons.map((l) => [l.id, l]));

    let score = 0;
    const breakdown = qIds.map((lid, idx) => {
      const l = lessonMap.get(lid);
      if (!l) return { lessonId: lid, correct: false, explanation: "" };
      const parsed = parseLessonContent(l.content);
      const correct = answers[idx] === parsed.challenge.correctIndex;
      if (correct) score += 1;
      return {
        lessonId: lid,
        title: l.title,
        correct,
        explanation: parsed.challenge.explanation,
      };
    });

    const now = new Date();

    const outcome = await prisma.$transaction(async (tx) => {
      const fresh = await tx.duel.findUnique({ where: { id: duel.id } });
      if (!fresh) throw new Error("Duelo não encontrado.");

      const updatedData: Record<string, unknown> = isChallenger
        ? {
            challengerScore: score,
            challengerTimeMs: timeMs,
            challengerDoneAt: now,
          }
        : {
            opponentScore: score,
            opponentTimeMs: timeMs,
            opponentDoneAt: now,
          };

      const cScore = isChallenger ? score : fresh.challengerScore;
      const cTime = isChallenger ? timeMs : fresh.challengerTimeMs;
      const cDone = isChallenger ? now : fresh.challengerDoneAt;

      const oScore = isOpponent ? score : fresh.opponentScore;
      const oTime = isOpponent ? timeMs : fresh.opponentTimeMs;
      const oDone = isOpponent ? now : fresh.opponentDoneAt;

      let nextStatus: DuelStatus =
        fresh.status === DuelStatus.PENDING && isOpponent
          ? DuelStatus.ACTIVE
          : fresh.status;
      let winnerId: string | null = null;
      let xpAwardedToCurrentUser = 0;

      if (cDone && oDone && cScore !== null && oScore !== null) {
        nextStatus = DuelStatus.COMPLETED;
        const cTimeVal = cTime ?? 999_999;
        const oTimeVal = oTime ?? 999_999;

        if (cScore > oScore || (cScore === oScore && cTimeVal < oTimeVal)) {
          winnerId = fresh.challengerId;
        } else if (oScore > cScore || (oScore === cScore && oTimeVal < cTimeVal)) {
          winnerId = fresh.opponentId;
        } else {
          winnerId = null; // empate exato
        }

        updatedData.status = nextStatus;
        updatedData.winnerId = winnerId;
        updatedData.completedAt = now;

        // Entrega XP para os dois participantes
        if (winnerId) {
          const loserId =
            winnerId === fresh.challengerId ? fresh.opponentId : fresh.challengerId;
          await tx.user.update({
            where: { id: winnerId },
            data: {
              xp: { increment: fresh.xpStake },
              weeklyXp: { increment: fresh.xpStake },
            },
          });
          await tx.user.update({
            where: { id: loserId },
            data: {
              xp: { increment: 15 },
              weeklyXp: { increment: 15 },
            },
          });
          xpAwardedToCurrentUser = winnerId === user.id ? fresh.xpStake : 15;
        } else {
          await tx.user.updateMany({
            where: { id: { in: [fresh.challengerId, fresh.opponentId] } },
            data: {
              xp: { increment: 25 },
              weeklyXp: { increment: 25 },
            },
          });
          xpAwardedToCurrentUser = 25;
        }
      } else {
        updatedData.status = nextStatus;
      }

      const saved = await tx.duel.update({
        where: { id: duel.id },
        data: updatedData,
      });

      return { saved, xpAwardedToCurrentUser };
    });

    revalidatePath("/duels");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");
    revalidatePath("/");

    return NextResponse.json({
      score,
      total: qIds.length,
      timeMs,
      status: outcome.saved.status,
      winnerId: outcome.saved.winnerId,
      xpAwarded: outcome.xpAwardedToCurrentUser,
      breakdown,
    });
  } catch (error) {
    console.error("Erro em POST /api/duels/[id]:", error);
    return NextResponse.json({ error: "Erro ao enviar resultado do X1." }, { status: 500 });
  }
}
