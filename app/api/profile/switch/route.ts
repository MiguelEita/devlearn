import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, PUBLIC_USER_SELECT } from "@/lib/auth";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Alternância rápida de contas desabilitada em produção." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";

    if (!userId) {
      return NextResponse.json({ error: "Informe o userId." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: PUBLIC_USER_SELECT,
    });
    if (!user) {
      return NextResponse.json({ error: "Perfil não encontrado." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/office");
    revalidatePath("/profile");
    revalidatePath("/leaderboard");
    revalidatePath("/community");

    const response = NextResponse.json({ switched: true, user });
    attachSessionCookie(response, user.id);

    return response;
  } catch (error) {
    console.error("Erro em POST /api/profile/switch:", error);
    return NextResponse.json({ error: "Erro ao alternar perfil." }, { status: 500 });
  }
}
