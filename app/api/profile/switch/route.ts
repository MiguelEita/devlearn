import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { USER_COOKIE_NAME } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";

    if (!userId) {
      return NextResponse.json({ error: "Informe o userId." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "Perfil não encontrado." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/profile");
    revalidatePath("/leaderboard");
    revalidatePath("/community");

    const response = NextResponse.json({ switched: true, user });
    response.cookies.set(USER_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (error) {
    console.error("Erro em POST /api/profile/switch:", error);
    return NextResponse.json({ error: "Erro ao alternar perfil." }, { status: 500 });
  }
}
