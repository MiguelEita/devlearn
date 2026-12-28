import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DuelStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";
import { createNotification } from "@/lib/notifications";
import { getBrazilDateKey } from "@/lib/streak";

const MAX_REWARDED_DUELS_PER_DAY = 5;
const MIN_DUEL_TIME_MS = 2_000;
const MAX_DUEL_TIME_MS = 3_600_000;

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

    if (duel.status === DuelStatus.PENDING) {
      return NextResponse.json(
        {
          error:
            "Este X1 ainda está aguardando o desafiado aceitar o convite antes de começar.",
        },
        { status: 409 }
      );
    }

    if (duel.status === DuelStatus.DECLINED || duel.status === DuelStatus.COMPLETED) {
      return NextResponse.json(
        { error: "Este duelo X1 já foi encerrado." },
        { status: 409 }
      );
    }

    const isChallenger = duel.challengerId === user.id;
    const alreadyPlayed = isChallenger
      ? Boolean(duel.challengerDoneAt)
      : Boolean(duel.opponentDoneAt);

    // Registra o início oficial do cronômetro no servidor na 1ª abertura (impede falsificação de timeMs)
    if (!alreadyPlayed) {
      const now = new Date();
      if (isChallenger && !duel.challengerStartedAt) {
        await prisma.duel.updateMany({
          where: { id: duel.id, status: DuelStatus.ACTIVE, challengerStartedAt: null },
          data: { challengerStartedAt: now },
        });
      } else if (!isChallenger && !duel.opponentStartedAt) {
        await prisma.duel.updateMany({
          where: { id: duel.id, status: DuelStatus.ACTIVE, opponentStartedAt: null },
          data: { opponentStartedAt: now },
        });
      }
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
      .map((l, idx) => {
        const publicContent = toPublicLessonContent(parseLessonContent(l.content));
        return {
          // Oculta o lessonId real do banco para evitar que o jogador abra /lesson/<id> para colar
          lessonId: `q-${idx + 1}`,
          lessonTitle: l.title,
          trackTitle: l.module.track.title,
          challenge: publicContent.challenge,
        };
      });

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

    if (body?.action === "ACCEPT") {
      if (!isOpponent) {
        return NextResponse.json(
          { error: "Apenas o desafiado pode aceitar o convite de X1." },
          { status: 403 }
        );
      }
      const accepted = await prisma.duel.updateMany({
        where: {
          id: duel.id,
          opponentId: user.id,
          status: DuelStatus.PENDING,
        },
        data: { status: DuelStatus.ACTIVE },
      });
      if (accepted.count !== 1) {
        return NextResponse.json(
          { error: "Este convite de X1 já foi aceito, recusado ou encerrado." },
          { status: 409 }
        );
      }
      await createNotification({
        userId: duel.challengerId,
        actorId: user.id,
        type: "DUEL_INVITE",
        title: `@${user.username} aceitou seu X1!`,
        body: "A partida foi liberada — entre na Arena X1! Quem fizer mais pontos em menos tempo ganha.",
        href: "/duels",
      });
      revalidatePath("/duels");
      return NextResponse.json({ accepted: true, duelId: duel.id });
    }

    if (body?.action === "CANCEL") {
      if (!isChallenger) {
        return NextResponse.json(
          { error: "Apenas quem enviou o convite pode cancelá-lo." },
          { status: 403 }
        );
      }
      const canceled = await prisma.duel.updateMany({
        where: {
          id: duel.id,
          challengerId: user.id,
          status: DuelStatus.PENDING,
        },
        data: { status: DuelStatus.DECLINED },
      });
      if (canceled.count !== 1) {
        return NextResponse.json(
          { error: "Este convite já foi aceito ou encerrado." },
          { status: 409 }
        );
      }
      revalidatePath("/duels");
      return NextResponse.json({ canceled: true });
    }

    if (body?.action === "DECLINE") {
      if (!isOpponent) {
        return NextResponse.json(
          { error: "Apenas o desafiado pode recusar um X1 pendente." },
          { status: 400 }
        );
      }
      // Recusa atômica: só recusa se ainda estiver PENDING e o desafiado não jogou
      const declined = await prisma.duel.updateMany({
        where: {
          id: duel.id,
          opponentId: user.id,
          status: DuelStatus.PENDING,
          opponentDoneAt: null,
        },
        data: { status: DuelStatus.DECLINED },
      });
      if (declined.count !== 1) {
        return NextResponse.json(
          { error: "Este duelo já foi iniciado ou encerrado e não pode mais ser recusado." },
          { status: 409 }
        );
      }
      revalidatePath("/duels");
      return NextResponse.json({ declined: true });
    }

    if (duel.status === DuelStatus.PENDING) {
      return NextResponse.json(
        { error: "Aguardando o desafiado aceitar o X1 antes de enviar respostas." },
        { status: 409 }
      );
    }

    if (duel.status === DuelStatus.DECLINED || duel.status === DuelStatus.COMPLETED) {
      return NextResponse.json(
        { error: "Este duelo X1 já foi encerrado." },
        { status: 400 }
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

    const startedAt = isChallenger ? duel.challengerStartedAt : duel.opponentStartedAt;
    if (!startedAt) {
      return NextResponse.json(
        { error: "Abra o duelo X1 antes de enviar as respostas." },
        { status: 400 }
      );
    }

    const now = new Date();
    // Tempo calculado 100% no servidor (ignora qualquer valor enviado pelo cliente)
    const timeMs = Math.max(
      MIN_DUEL_TIME_MS,
      Math.min(MAX_DUEL_TIME_MS, now.getTime() - startedAt.getTime())
    );

    const lessons = await prisma.lesson.findMany({
      where: { id: { in: qIds } },
      select: { id: true, title: true, content: true },
    });
    const lessonMap = new Map(lessons.map((l) => [l.id, l]));

    let score = 0;
    const breakdown = qIds.map((lid, idx) => {
      const l = lessonMap.get(lid);
      if (!l) return { lessonId: `q-${idx + 1}`, title: "", correct: false, explanation: "" };
      const parsed = parseLessonContent(l.content);
      const correct = answers[idx] === parsed.challenge.correctIndex;
      if (correct) score += 1;
      return {
        lessonId: `q-${idx + 1}`,
        title: l.title,
        correct,
        explanation: parsed.challenge.explanation,
      };
    });

    const todayKey = getBrazilDateKey(now);
    const since36h = new Date(now.getTime() - 36 * 60 * 60 * 1000);

    const outcome = await prisma.$transaction(async (tx) => {
      // 1) Lock ATÔMICO da jogada deste participante (exige status ACTIVE — após aceite do desafiado!)
      const recorded = isChallenger
        ? await tx.duel.updateMany({
            where: {
              id: duel.id,
              status: DuelStatus.ACTIVE,
              challengerDoneAt: null,
            },
            data: {
              challengerScore: score,
              challengerTimeMs: timeMs,
              challengerDoneAt: now,
            },
          })
        : await tx.duel.updateMany({
            where: {
              id: duel.id,
              status: DuelStatus.ACTIVE,
              opponentDoneAt: null,
            },
            data: {
              opponentScore: score,
              opponentTimeMs: timeMs,
              opponentDoneAt: now,
            },
          });

      if (recorded.count !== 1) {
        return { duplicate: true as const };
      }

      const fresh = await tx.duel.findUnique({ where: { id: duel.id } });
      if (!fresh) {
        return { duplicate: true as const };
      }

      // 2) Se ambos concluíram, faz lock ATÔMICO de encerramento (impede multiplicação de XP!)
      if (
        fresh.challengerDoneAt &&
        fresh.opponentDoneAt &&
        fresh.challengerScore !== null &&
        fresh.opponentScore !== null
      ) {
        const cScore = fresh.challengerScore;
        const oScore = fresh.opponentScore;
        const cTimeVal = fresh.challengerTimeMs ?? MAX_DUEL_TIME_MS;
        const oTimeVal = fresh.opponentTimeMs ?? MAX_DUEL_TIME_MS;

        let winnerId: string | null = null;
        if (cScore > oScore || (cScore === oScore && cTimeVal < oTimeVal)) {
          winnerId = fresh.challengerId;
        } else if (oScore > cScore || (oScore === cScore && oTimeVal < cTimeVal)) {
          winnerId = fresh.opponentId;
        }

        const finalized = await tx.duel.updateMany({
          where: {
            id: duel.id,
            status: { not: DuelStatus.COMPLETED },
            challengerDoneAt: { not: null },
            opponentDoneAt: { not: null },
          },
          data: {
            status: DuelStatus.COMPLETED,
            winnerId,
            completedAt: now,
          },
        });

        let xpAwardedToCurrentUser = 0;

        if (finalized.count === 1) {
          // Helper de teto diário de XP em X1 (anti-farm com conta fake)
          const countCompletedToday = async (uid: string) => {
            const recent = await tx.duel.findMany({
              where: {
                status: DuelStatus.COMPLETED,
                completedAt: { gte: since36h },
                OR: [{ challengerId: uid }, { opponentId: uid }],
              },
              select: { completedAt: true },
            });
            return recent.filter(
              (r) => r.completedAt && getBrazilDateKey(r.completedAt) === todayKey
            ).length;
          };

          const [cDailyCount, oDailyCount] = await Promise.all([
            countCompletedToday(fresh.challengerId),
            countCompletedToday(fresh.opponentId),
          ]);

          const awardXpIfEligible = async (
            uid: string,
            playerScore: number,
            amount: number,
            coinsAmount: number,
            dailyCount: number
          ) => {
            // Exige pelo menos 1 acerto e respeita o limite diário de duelos premiados
            if (playerScore < 1 || dailyCount > MAX_REWARDED_DUELS_PER_DAY) {
              return 0;
            }
            await tx.user.update({
              where: { id: uid },
              data: {
                xp: { increment: amount },
                weeklyXp: { increment: amount },
                coins: { increment: coinsAmount },
              },
            });
            return amount;
          };

          let cAward = 0;
          let oAward = 0;
          if (winnerId === fresh.challengerId) {
            cAward = await awardXpIfEligible(
              fresh.challengerId,
              cScore,
              fresh.xpStake,
              30,
              cDailyCount
            );
            oAward = await awardXpIfEligible(fresh.opponentId, oScore, 15, 10, oDailyCount);
          } else if (winnerId === fresh.opponentId) {
            oAward = await awardXpIfEligible(
              fresh.opponentId,
              oScore,
              fresh.xpStake,
              30,
              oDailyCount
            );
            cAward = await awardXpIfEligible(fresh.challengerId, cScore, 15, 10, cDailyCount);
          } else {
            cAward = await awardXpIfEligible(fresh.challengerId, cScore, 25, 15, cDailyCount);
            oAward = await awardXpIfEligible(fresh.opponentId, oScore, 25, 15, oDailyCount);
          }

          xpAwardedToCurrentUser = isChallenger ? cAward : oAward;
        }

        const saved = (await tx.duel.findUnique({ where: { id: duel.id } })) ?? fresh;
        return {
          duplicate: false as const,
          saved,
          justCompleted: finalized.count === 1,
          xpAwardedToCurrentUser,
        };
      }

      return {
        duplicate: false as const,
        saved: fresh,
        justCompleted: false,
        xpAwardedToCurrentUser: 0,
      };
    });

    if (outcome.duplicate) {
      return NextResponse.json(
        { error: "Você já enviou sua rodada neste duelo X1." },
        { status: 409 }
      );
    }

    if (outcome.justCompleted && outcome.saved.status === DuelStatus.COMPLETED) {
      const otherUserId = isChallenger ? duel.opponentId : duel.challengerId;
      const otherWon = outcome.saved.winnerId === otherUserId;
      const isDraw = outcome.saved.winnerId === null;
      await createNotification({
        userId: otherUserId,
        actorId: user.id,
        type: "DUEL_RESULT",
        title: otherWon
          ? `Vitória no X1 contra @${user.username}!`
          : isDraw
            ? `Empate no X1 com @${user.username}!`
            : `Resultado do X1 contra @${user.username}`,
        body: otherWon
          ? `Você venceu a disputa na Arena X1!`
          : isDraw
            ? `Empate técnico na Arena X1!`
            : `@${user.username} venceu essa rodada — bora uma revanche?`,
        href: "/duels",
      });
    }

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
