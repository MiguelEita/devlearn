import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { getTicketByCode } from "@/lib/office-tickets";
import { runTicketTestsOnServer } from "@/lib/server-ticket-runner";
import { calculateUserStreak } from "@/lib/streak";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      ticketCode?: unknown;
      code?: unknown;
    } | null;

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

        if (newlyCompleted) {
          const nextStreak = await calculateUserStreak(tx, user.id, [], now);
          const updatedUser = await tx.user.update({
            where: { id: user.id },
            data: {
              xp: { increment: xpEarned },
              weeklyXp: { increment: xpEarned },
              streak: nextStreak,
            },
          });
          return { updatedUser, xpEarned, alreadyCompleted };
        }

        const freshUser = (await tx.user.findUnique({ where: { id: user.id } })) ?? user;
        return { updatedUser: freshUser, xpEarned: 0, alreadyCompleted };
      });

      revalidatePath("/");
      revalidatePath("/office");
      revalidatePath("/leaderboard");
      revalidatePath("/profile");

      return NextResponse.json({
        deployed: true,
        alreadyCompleted: result.alreadyCompleted,
        xpEarned: result.xpEarned,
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
