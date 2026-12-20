import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      {
        error:
          "Em produção, recupere vidas completando uma revisão prática (/api/lives/practice) ou aguardando a recarga automática.",
      },
      { status: 403 }
    );
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lives: user.maxLives,
        lastLifeRest: new Date(),
      },
    });

    revalidatePath("/");
    revalidatePath("/community");

    return NextResponse.json({
      restored: true,
      user: {
        xp: updatedUser.xp,
        streak: updatedUser.streak,
        lives: updatedUser.lives,
        maxLives: updatedUser.maxLives,
      },
    });
  } catch (error) {
    console.error("Erro em POST /api/lives/restore:", error);
    return NextResponse.json(
      { error: "Não foi possível restaurar suas vidas." },
      { status: 500 }
    );
  }
}
