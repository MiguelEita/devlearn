import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Faça login para escolher uma trilha." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as { trackId?: unknown } | null;
    const trackId = typeof body?.trackId === "string" ? body.trackId.trim() : "";

    if (!trackId) {
      return NextResponse.json({ error: "Informe o trackId." }, { status: 400 });
    }

    const track = await prisma.track.findUnique({
      where: { id: trackId },
      select: { id: true, title: true, slug: true },
    });

    if (!track) {
      return NextResponse.json({ error: "Trilha não encontrada." }, { status: 404 });
    }

    if (user.activeTrackId && user.activeTrackId !== track.id) {
      return NextResponse.json(
        {
          error:
            "Você já está cursando outra trilha! Saia da trilha atual antes de iniciar uma nova (seu progresso e XP continuam salvos).",
        },
        { status: 409 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { activeTrackId: track.id },
    });

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath("/profile");

    return NextResponse.json({ activeTrack: track });
  } catch (error) {
    console.error("Erro em POST /api/tracks/active:", error);
    return NextResponse.json({ error: "Erro ao ativar trilha." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { activeTrackId: null },
    });

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath("/profile");

    return NextResponse.json({ activeTrack: null });
  } catch (error) {
    console.error("Erro em DELETE /api/tracks/active:", error);
    return NextResponse.json({ error: "Erro ao sair da trilha." }, { status: 500 });
  }
}
