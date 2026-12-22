import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, verifyPassword } from "@/lib/auth";
import { DEFAULT_USER_EMAIL } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      identifier?: unknown;
      password?: unknown;
      demo?: unknown;
    } | null;

    if (body?.demo === true) {
      const demoAllowed =
        process.env.NODE_ENV !== "production" || process.env.ENABLE_DEMO_LOGIN === "true";
      if (!demoAllowed) {
        return NextResponse.json(
          { error: "Login de demonstração desabilitado em produção. Crie sua conta gratuita!" },
          { status: 403 }
        );
      }

      const demoUser = await prisma.user.findUnique({
        where: { email: DEFAULT_USER_EMAIL },
      });
      if (!demoUser) {
        return NextResponse.json(
          { error: "Conta demo não encontrada. Execute npm run db:seed primeiro." },
          { status: 404 }
        );
      }

      revalidatePath("/");
      revalidatePath("/leaderboard");
      revalidatePath("/profile");
      const response = NextResponse.json({
        user: {
          id: demoUser.id,
          name: demoUser.name,
          username: demoUser.username,
          email: demoUser.email,
        },
      });
      attachSessionCookie(response, demoUser.id);
      return response;
    }

    const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!identifier || !password || password.length > 128) {
      return NextResponse.json(
        { error: "Informe seu e-mail (ou @username) e sua senha." },
        { status: 400 }
      );
    }

    const normalized = identifier.replace(/^@+/, "").toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: normalized, mode: "insensitive" } },
          { username: { equals: normalized, mode: "insensitive" } },
        ],
      },
    });

    if (!user) {
      return NextResponse.json({ error: "E-mail/usuário ou senha incorretos." }, { status: 401 });
    }

    if (user.isBanned) {
      return NextResponse.json(
        {
          error: user.banReason
            ? `Conta suspensa pela moderação: ${user.banReason}`
            : "Sua conta foi suspensa pela moderação da DevLearn.",
        },
        { status: 403 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          error: user.googleId
            ? "Esta conta foi criada com o Google. Clique em 'Continuar com Google' para entrar."
            : "E-mail/usuário ou senha incorretos.",
        },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "E-mail/usuário ou senha incorretos." }, { status: 401 });
    }

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");
    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
    });
    attachSessionCookie(response, user.id);
    return response;
  } catch (error) {
    console.error("Erro em POST /api/auth/login:", error);
    return NextResponse.json({ error: "Erro ao fazer login." }, { status: 500 });
  }
}
