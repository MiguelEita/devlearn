import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { getTicketByCode } from "@/lib/office-tickets";
import { runTicketTestsOnServer } from "@/lib/server-ticket-runner";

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
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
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
      const result = await prisma.$transaction(async (tx) => {
        const existing = await tx.ticketCompletion.findUnique({
          where: {
            userId_ticketCode: {
              userId: user.id,
              ticketCode: ticket.code,
            },
          },
        });

        const alreadyCompleted = Boolean(existing);
        let xpEarned = 0;

        if (!alreadyCompleted) {
          xpEarned = ticket.xpReward;
          await tx.ticketCompletion.create({
            data: {
              userId: user.id,
              ticketCode: ticket.code,
              xpEarned,
            },
          });
        }

        const updatedUser = !alreadyCompleted
          ? await tx.user.update({
              where: { id: user.id },
              data: {
                xp: { increment: xpEarned },
                weeklyXp: { increment: xpEarned },
                streak: user.streak === 0 ? 1 : user.streak,
              },
            })
          : user;

        return { updatedUser, xpEarned, alreadyCompleted };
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

    // Subiu código quebrado em produção -> desconta 1 vida
    const nextLives = Math.max(0, user.lives - 1);
    const shouldResetTimer = user.lives === user.maxLives;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lives: nextLives,
        ...(shouldResetTimer ? { lastLifeRest: new Date() } : {}),
      },
    });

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
