import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, hashPassword } from "@/lib/auth";
import { AVATAR_COLORS, AVATAR_ICONS } from "@/lib/avatar-presets";

const VALID_COLORS = new Set(AVATAR_COLORS.map((c) => c.id));
const VALID_ICONS = new Set<string>(AVATAR_ICONS.map((i) => i.id));

function sanitizeUsername(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawUsername = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";
    const avatarColor =
      typeof body.avatarColor === "string" && VALID_COLORS.has(body.avatarColor)
        ? body.avatarColor
        : "ember";
    const avatarIcon =
      typeof body.avatarIcon === "string" && VALID_ICONS.has(body.avatarIcon)
        ? body.avatarIcon
        : "code";

    const username = sanitizeUsername(rawUsername || email.split("@")[0] || "").slice(0, 30);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Informe seu nome (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    }
    if (username.length < 3) {
      return NextResponse.json(
        { error: "Escolha um @username com pelo menos 3 caracteres (letras, números, . _ -)." },
        { status: 400 }
      );
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { error: "A senha precisa ter entre 6 e 128 caracteres." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { email: true, username: true },
    });

    if (existing) {
      const conflictField =
        existing.email === email
          ? "Este e-mail já está cadastrado."
          : `O username @${username} já está em uso.`;
      return NextResponse.json({ error: conflictField }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        username,
        passwordHash: hashPassword(password),
        avatarColor,
        avatarIcon,
        title: "Code Explorer",
        xp: 0,
        weeklyXp: 0,
        streak: 0,
        lives: 5,
        maxLives: 5,
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
      },
    });

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    const response = NextResponse.json({ user }, { status: 201 });
    attachSessionCookie(response, user.id);
    return response;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Este e-mail ou @username já está em uso." },
        { status: 409 }
      );
    }
    console.error("Erro em POST /api/auth/register:", error);
    return NextResponse.json({ error: "Erro ao criar conta." }, { status: 500 });
  }
}
