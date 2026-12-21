import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { safeEqualStrings } from "@/lib/auth";

export async function GET(request: Request) {
  await connection();
  const authHeader = request.headers.get("authorization") ?? "";
  const cronSecret = process.env.CRON_SECRET?.trim();

  if (!cronSecret || !safeEqualStrings(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const result = await prisma.user.updateMany({
      data: { weeklyXp: 0 },
    });

    revalidatePath("/leaderboard");
    revalidatePath("/");
    revalidatePath("/profile");

    return NextResponse.json({
      reset: true,
      usersReset: result.count,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Erro em GET /api/cron/reset-weekly:", error);
    return NextResponse.json({ error: "Erro ao resetar ranking semanal." }, { status: 500 });
  }
}
