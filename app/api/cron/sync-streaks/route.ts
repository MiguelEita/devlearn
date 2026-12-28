import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { safeEqualStrings } from "@/lib/auth";
import { computeAndSyncStreaksForUsers } from "@/lib/streak";

/**
 * Cron diário às 00:00 horário de Brasília (03:00 UTC):
 * recalcula e reseta para 0 a ofensiva de qualquer usuário que passou
 * o dia anterior inteiro sem concluir uma lição/chamado (e sem Congelamento).
 */
export async function GET(request: Request) {
  await connection();
  const authHeader = request.headers.get("authorization") ?? "";
  const cronSecret = process.env.CRON_SECRET?.trim();

  if (!cronSecret || !safeEqualStrings(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      select: { id: true, streak: true, streakFreezes: true },
    });

    const synced = await computeAndSyncStreaksForUsers(prisma, users);
    let updatedCount = 0;
    for (const u of users) {
      if ((synced.get(u.id) ?? 0) !== u.streak) {
        updatedCount++;
      }
    }

    revalidatePath("/leaderboard");
    revalidatePath("/");
    revalidatePath("/profile");

    return NextResponse.json({
      synced: true,
      totalUsers: users.length,
      streaksUpdated: updatedCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Erro em GET /api/cron/sync-streaks:", error);
    return NextResponse.json(
      { error: "Erro ao sincronizar ofensivas diárias." },
      { status: 500 }
    );
  }
}
