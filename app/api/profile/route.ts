import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { attachSessionCookie, PUBLIC_USER_SELECT } from "@/lib/auth";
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

function validateAvatarUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const allowedProtocols =
      process.env.NODE_ENV === "production" ? ["https:"] : ["https:", "http:"];
    if (!allowedProtocols.includes(parsed.protocol)) {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString().slice(0, 500);
  } catch {
    return null;
  }
}

// Editar / customizar o perfil ativo
export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const name =
      typeof body.name === "string" ? body.name.trim().slice(0, 60) : user.name ?? "";
    const username =
      typeof body.username === "string"
        ? sanitizeUsername(body.username).slice(0, 30)
        : user.username;
    const bio =
      typeof body.bio === "string" ? body.bio.trim().slice(0, 220) || null : user.bio;
    const title =
      typeof body.title === "string" && body.title.trim().length > 0
        ? body.title.trim().slice(0, 40)
        : user.title;
    const avatarColor =
      typeof body.avatarColor === "string" && VALID_COLORS.has(body.avatarColor)
        ? body.avatarColor
        : user.avatarColor;
    const avatarIcon =
      typeof body.avatarIcon === "string" && VALID_ICONS.has(body.avatarIcon)
        ? body.avatarIcon
        : user.avatarIcon;
    const avatarUrl =
      body.avatarUrl !== undefined ? validateAvatarUrl(body.avatarUrl) : user.avatarUrl;

    if (name.length < 2) {
      return NextResponse.json(
        { error: "O nome precisa ter pelo menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: "O @username precisa ter pelo menos 3 caracteres (letras, números, . _ -)." },
        { status: 400 }
      );
    }

    if (username !== user.username) {
      const conflict = await prisma.user.findUnique({ where: { username } });
      if (conflict && conflict.id !== user.id) {
        return NextResponse.json(
          { error: `O username @${username} já está em uso.` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        username,
        bio,
        title,
        avatarColor,
        avatarIcon,
        avatarUrl,
      },
      select: PUBLIC_USER_SELECT,
    });

    revalidatePath("/");
    revalidatePath("/profile");
    revalidatePath("/leaderboard");
    revalidatePath("/community");

    return NextResponse.json({ user: updated });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Este @username já está em uso." },
        { status: 409 }
      );
    }
    console.error("Erro em PATCH /api/profile:", error);
    return NextResponse.json({ error: "Erro ao salvar perfil." }, { status: 500 });
  }
}

// Criar um novo perfil de testes (somente fora de produção)
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Criação rápida de perfil de teste desabilitada em produção. Use /login." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    const username =
      typeof body.username === "string" ? sanitizeUsername(body.username).slice(0, 30) : "";
    const emailRaw = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const email = emailRaw || `${username}@devlearn.local`;
    const bio = typeof body.bio === "string" ? body.bio.trim().slice(0, 220) || null : null;
    const title =
      typeof body.title === "string" && body.title.trim().length > 0
        ? body.title.trim().slice(0, 40)
        : "Code Explorer";
    const avatarColor =
      typeof body.avatarColor === "string" && VALID_COLORS.has(body.avatarColor)
        ? body.avatarColor
        : "ember";
    const avatarIcon =
      typeof body.avatarIcon === "string" && VALID_ICONS.has(body.avatarIcon)
        ? body.avatarIcon
        : "code";
    const avatarUrl = validateAvatarUrl(body.avatarUrl);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Informe um nome com pelo menos 2 caracteres." },
        { status: 400 }
      );
    }
    if (username.length < 3) {
      return NextResponse.json(
        { error: "Informe um @username com pelo menos 3 caracteres válidos." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Já existe um perfil com este @username ou e-mail." },
        { status: 409 }
      );
    }

    const created = await prisma.user.create({
      data: {
        name,
        username,
        email,
        bio,
        title,
        avatarColor,
        avatarIcon,
        avatarUrl,
        xp: 0,
        weeklyXp: 0,
        streak: 0,
        lives: 5,
        maxLives: 5,
      },
      select: PUBLIC_USER_SELECT,
    });

    revalidatePath("/");
    revalidatePath("/profile");
    revalidatePath("/leaderboard");
    revalidatePath("/community");

    const response = NextResponse.json({ user: created }, { status: 201 });
    attachSessionCookie(response, created.id);

    return response;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Já existe um perfil com este @username ou e-mail." },
        { status: 409 }
      );
    }
    console.error("Erro em POST /api/profile:", error);
    return NextResponse.json({ error: "Erro ao criar novo perfil." }, { status: 500 });
  }
}
