import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import {
  getCareerRank,
  getTicketByCode,
  resolveOfficeTrackSlug,
} from "@/lib/office-tickets";
import { runTicketTestsOnServer } from "@/lib/server-ticket-runner";
import { calculateUserStreak } from "@/lib/streak";
import { createNotification } from "@/lib/notifications";

const MAX_TICKET_BODY_BYTES = 32_768;

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_TICKET_BODY_BYTES) {
      return NextResponse.json(
        { error: "Payload muito grande. Reduza o tamanho do código enviado." },
        { status: 413 }
      );
    }

    const rawText = await request.text().catch(() => "");
    if (rawText.length > MAX_TICKET_BODY_BYTES) {
      return NextResponse.json(
        { error: "Payload muito grande. Reduza o tamanho do código enviado." },
        { status: 413 }
      );
    }

    let body: { ticketCode?: unknown; code?: unknown } | null = null;
    try {
      body = JSON.parse(rawText) as { ticketCode?: unknown; code?: unknown };
    } catch {
      body = null;
    }

    const ticketCode = typeof body?.ticketCode === "string" ? body.ticketCode.trim() : "";
    const code = typeof body?.code === "string" ? body.code : "";

    if (!ticketCode || code.trim().length === 0) {
      return NextResponse.json(
        { error: "Informe o código do chamado e o código-fonte para deploy." },
        { status: 400 }
      );
    }

    const ticket = getTicketByCode(ticketCode);
    if (!ticket) {
      return NextResponse.json({ error: "Chamado não encontrado." }, { status: 404 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Você precisa estar autenticado para fazer deploy." },
        { status: 401 }
      );
    }

    // Trava server-side: o chamado precisa pertencer à trilha ativa atual do usuário
    if (!user.activeTrackId) {
      return NextResponse.json(
        { error: "Escolha uma trilha ativa antes de resolver chamados no Escritório." },
        { status: 403 }
      );
    }
    const activeTrack = await prisma.track.findUnique({
      where: { id: user.activeTrackId },
      select: { slug: true, title: true },
    });
    if (!activeTrack || resolveOfficeTrackSlug(activeTrack) !== ticket.trackSlug) {
      return NextResponse.json(
        {
          error:
            "Este chamado não pertence à sua trilha ativa atual. Troque de trilha no painel principal para acessá-lo.",
        },
        { status: 403 }
      );
    }

    if (user.lives <= 0) {
      return NextResponse.json(
        {
          error: "NO_LIVES",
          message:
            "Você está sem vidas para fazer deploy em produção! Recupere suas vidas para tentar novamente.",
          blocked: true,
          nextLifeAt: getNextLifeAt(user),
          user: {
            xp: user.xp,
            weeklyXp: user.weeklyXp,
            streak: user.streak,
            lives: user.lives,
            maxLives: user.maxLives,
          },
        },
        { status: 403 }
      );
    }

    // Validação oficial server-side em sandbox node:vm com timeout
    const evaluation = runTicketTestsOnServer(ticket.code, code);

    if (evaluation.allPassed) {
      const now = new Date();
      const result = await prisma.$transaction(async (tx) => {
        const prevCount = await tx.ticketCompletion.count({
          where: { userId: user.id },
        });
        const careerBefore = getCareerRank(prevCount);

        // Inserção atômica: evita XP duplicado ou erro P2002 em cliques concorrentes
        const inserted = await tx.ticketCompletion.createMany({
          data: [
            {
              userId: user.id,
              ticketCode: ticket.code,
              xpEarned: ticket.xpReward,
              completedAt: now,
            },
          ],
          skipDuplicates: true,
        });

        const newlyCompleted = inserted.count === 1;
        const alreadyCompleted = !newlyCompleted;
        const xpEarned = newlyCompleted ? ticket.xpReward : 0;
        const coinsEarned = newlyCompleted
          ? ticket.difficulty === "SENIOR"
            ? 60
            : ticket.difficulty === "PLENO"
              ? 45
              : 30
          : 0;
        const newCount = newlyCompleted ? prevCount + 1 : prevCount;
        const careerAfter = getCareerRank(newCount);
        const promotedTo =
          newlyCompleted && careerAfter.level > careerBefore.level ? careerAfter : null;

        if (newlyCompleted) {
          const nextStreak = await calculateUserStreak(tx, user.id, [], now);
          const updatedUser = await tx.user.update({
            where: { id: user.id },
            data: {
              xp: { increment: xpEarned },
              weeklyXp: { increment: xpEarned },
              coins: { increment: coinsEarned },
              streak: nextStreak,
            },
          });

          if (promotedTo) {
            await createNotification(
              {
                userId: user.id,
                type: "PROMOTION",
                title: `Promoção: ${promotedTo.role}!`,
                body: promotedTo.promotionSpeech,
                href: "/office",
              },
              tx
            );
          }

          return { updatedUser, xpEarned, alreadyCompleted, careerAfter, promotedTo };
        }

        const freshUser = (await tx.user.findUnique({ where: { id: user.id } })) ?? user;
        return {
          updatedUser: freshUser,
          xpEarned: 0,
          alreadyCompleted,
          careerAfter,
          promotedTo: null,
        };
      });

      revalidatePath("/");
      revalidatePath("/office");
      revalidatePath("/leaderboard");
      revalidatePath("/profile");

      return NextResponse.json({
        deployed: true,
        alreadyCompleted: result.alreadyCompleted,
        xpEarned: result.xpEarned,
        careerRank: result.careerAfter,
        promotedTo: result.promotedTo,
        evaluation,
        npcSpeech: ticket.npc.successSpeech,
        user: {
          xp: result.updatedUser.xp,
          weeklyXp: result.updatedUser.weeklyXp,
          streak: result.updatedUser.streak,
          lives: result.updatedUser.lives,
          maxLives: result.updatedUser.maxLives,
        },
      });
    }

    // Subiu código quebrado em produção -> desconta 1 vida atomicamente
    const shouldResetTimer = user.lives === user.maxLives;
    await prisma.user.updateMany({
      where: {
        id: user.id,
        lives: { gt: 0 },
      },
      data: {
        lives: { decrement: 1 },
        ...(shouldResetTimer ? { lastLifeRest: new Date() } : {}),
      },
    });

    const updatedUser = (await prisma.user.findUnique({ where: { id: user.id } })) ?? user;

    revalidatePath("/");
    revalidatePath("/office");

    return NextResponse.json({
      deployed: false,
      blocked: updatedUser.lives <= 0,
      nextLifeAt: getNextLifeAt(updatedUser),
      evaluation,
      npcSpeech: ticket.npc.failSpeech,
      user: {
        xp: updatedUser.xp,
        weeklyXp: updatedUser.weeklyXp,
        streak: updatedUser.streak,
        lives: updatedUser.lives,
        maxLives: updatedUser.maxLives,
      },
    });
  } catch (error) {
    console.error("Erro em POST /api/tickets/complete:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar deploy do chamado." },
      { status: 500 }
    );
  }
}
