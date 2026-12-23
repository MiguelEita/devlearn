import { NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  getDailyQuestsForUser,
  isValidDailyQuestId,
} from "@/lib/daily-quests";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const data = await getDailyQuestsForUser(prisma, user.id);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Erro em GET /api/quests:", error);
    return NextResponse.json(
      { error: "Erro ao carregar missões diárias." },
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
      questId?: unknown;
    } | null;

    const questId = typeof body?.questId === "string" ? body.questId.trim() : "";
    if (!isValidDailyQuestId(questId)) {
      return NextResponse.json(
        { error: "Missão diária inválida." },
        { status: 400 }
      );
    }

    const now = new Date();
    const txResult = await prisma.$transaction(async (tx) => {
      const { dateKey, quests } = await getDailyQuestsForUser(tx, user.id, now);
      const targetQuest = quests.find((q) => q.id === questId);

      if (!targetQuest) {
        return { status: "NOT_FOUND" as const };
      }
      if (!targetQuest.completed) {
        return { status: "INCOMPLETE" as const, quest: targetQuest };
      }
      if (targetQuest.claimed) {
        return { status: "ALREADY_CLAIMED" as const, quest: targetQuest };
      }

      // Inserção atômica protegida por @@unique([userId, dateKey, questId])
      const inserted = await tx.dailyQuestClaim.createMany({
        data: [
          {
            userId: user.id,
            dateKey,
            questId: targetQuest.id,
            xpEarned: targetQuest.xpReward,
            claimedAt: now,
          },
        ],
        skipDuplicates: true,
      });

      if (inserted.count !== 1) {
        return { status: "ALREADY_CLAIMED" as const, quest: targetQuest };
      }

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          xp: { increment: targetQuest.xpReward },
          weeklyXp: { increment: targetQuest.xpReward },
          coins: { increment: 20 },
        },
        select: { xp: true, weeklyXp: true, coins: true },
      });

      return {
        status: "CLAIMED" as const,
        quest: { ...targetQuest, claimed: true },
        xpEarned: targetQuest.xpReward,
        user: updatedUser,
      };
    });

    if (txResult.status === "NOT_FOUND") {
      return NextResponse.json({ error: "Missão não encontrada." }, { status: 404 });
    }
    if (txResult.status === "INCOMPLETE") {
      return NextResponse.json(
        { error: "Complete o objetivo da missão antes de resgatar o XP." },
        { status: 400 }
      );
    }
    if (txResult.status === "ALREADY_CLAIMED") {
      return NextResponse.json(
        { error: "Você já resgatou o XP desta missão hoje!" },
        { status: 409 }
      );
    }

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    return NextResponse.json({
      claimed: true,
      quest: txResult.quest,
      xpEarned: txResult.xpEarned,
      user: txResult.user,
    });
  } catch (error) {
    console.error("Erro em POST /api/quests:", error);
    return NextResponse.json(
      { error: "Erro ao resgatar missão diária." },
      { status: 500 }
    );
  }
}
