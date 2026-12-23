import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

const ALLOWED_GOALS = new Set([30, 50, 75, 150]);

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      dailyXpGoal?: unknown;
      activeTrackId?: unknown;
      skip?: unknown;
    } | null;

    const rawGoal =
      typeof body?.dailyXpGoal === "number" && Number.isInteger(body.dailyXpGoal)
        ? body.dailyXpGoal
        : 50;
    const dailyXpGoal = ALLOWED_GOALS.has(rawGoal) ? rawGoal : 50;

    let nextTrackId: string | undefined = undefined;
    if (typeof body?.activeTrackId === "string" && body.activeTrackId.trim()) {
      const track = await prisma.track.findUnique({
        where: { id: body.activeTrackId.trim() },
        select: { id: true },
      });
      if (track) {
        nextTrackId = track.id;
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        dailyXpGoal,
        onboardingDone: true,
        ...(nextTrackId && !user.activeTrackId ? { activeTrackId: nextTrackId } : {}),
      },
    });

    revalidatePath("/");
    revalidatePath("/office");

    return NextResponse.json({
      ok: true,
      dailyXpGoal,
      onboardingDone: true,
    });
  } catch (error) {
    console.error("Erro em POST /api/onboarding:", error);
    return NextResponse.json(
      { error: "Erro ao salvar suas preferências." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  return POST(request);
}
