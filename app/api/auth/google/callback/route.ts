import { connection, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  OAUTH_STATE_COOKIE,
  resolveRequestOrigin,
  safeEqualStrings,
} from "@/lib/auth";

function buildBaseUsername(email: string, name?: string): string {
  const source = name?.trim() || email.split("@")[0] || "dev";
  const clean = source
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 20);
  return clean.length >= 3 ? clean : `dev${clean}`;
}

function redirectClearingState(targetUrl: string, secure: boolean): NextResponse {
  const response = NextResponse.redirect(targetUrl);
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure,
  });
  return response;
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const origin = resolveRequestOrigin(request);
  const isHttps = origin.startsWith("https://");
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    return redirectClearingState(`${origin}/?authError=google_cancelled`, isHttps);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectClearingState(`${origin}/?authError=google_not_configured`, isHttps);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  if (
    !code ||
    !returnedState ||
    !expectedState ||
    !safeEqualStrings(returnedState, expectedState)
  ) {
    return redirectClearingState(`${origin}/?authError=google_invalid_state`, isHttps);
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!tokenRes.ok) {
      return redirectClearingState(`${origin}/?authError=google_token_failed`, isHttps);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectClearingState(`${origin}/?authError=google_token_failed`, isHttps);
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      signal: AbortSignal.timeout(10_000),
    });

    if (!profileRes.ok) {
      return redirectClearingState(`${origin}/?authError=google_profile_failed`, isHttps);
    }

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      return redirectClearingState(`${origin}/?authError=google_profile_failed`, isHttps);
    }

    const email = profile.email.toLowerCase();

    // 1. Busca primeiro pelo googleId (identificador imutável da conta Google)
    let user = await prisma.user.findUnique({
      where: { googleId: profile.sub },
    });

    // 2. Se ainda não existe por googleId, vincula por e-mail apenas se não estiver vinculado a outro Google
    if (!user) {
      const byEmail = await prisma.user.findUnique({ where: { email } });
      if (byEmail) {
        if (byEmail.googleId && byEmail.googleId !== profile.sub) {
          return redirectClearingState(`${origin}/?authError=google_profile_failed`, isHttps);
        }
        user = await prisma.user.update({
          where: { id: byEmail.id },
          data: {
            googleId: profile.sub,
            // Revoga eventual senha pré-cadastrada sem verificação de e-mail para evitar account takeover
            passwordHash: null,
            avatarUrl: byEmail.avatarUrl ?? profile.picture ?? null,
            name: byEmail.name ?? profile.name ?? null,
          },
        });
      }
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          avatarUrl: user.avatarUrl ?? profile.picture ?? null,
          name: user.name ?? profile.name ?? null,
        },
      });
    }

    // 3. Novo usuário: streak começa em 0 (só sobe ao concluir uma lição/chamado!)
    if (!user) {
      const baseUsername = buildBaseUsername(email, profile.name);
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidateUsername =
          attempt === 0
            ? baseUsername
            : `${baseUsername}${Math.floor(100 + Math.random() * 9000)}`;
        try {
          user = await prisma.user.create({
            data: {
              email,
              googleId: profile.sub,
              username: candidateUsername,
              name: profile.name || candidateUsername,
              avatarUrl: profile.picture || null,
              avatarColor: "ember",
              avatarIcon: "code",
              title: "Code Explorer",
              xp: 0,
              weeklyXp: 0,
              streak: 0,
              lives: 5,
              maxLives: 5,
            },
          });
          break;
        } catch (err) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2002" &&
            attempt < 4
          ) {
            continue;
          }
          throw err;
        }
      }
    }

    if (!user) {
      return redirectClearingState(`${origin}/?authError=google_unexpected`, isHttps);
    }

    if (user.isBanned) {
      return redirectClearingState(`${origin}/?authError=account_banned`, isHttps);
    }

    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/profile");

    const response = redirectClearingState(`${origin}/`, isHttps);
    attachSessionCookie(response, user.id, { secure: isHttps });
    return response;
  } catch (error) {
    console.error("Erro em GET /api/auth/google/callback:", error);
    return redirectClearingState(`${origin}/?authError=google_unexpected`, isHttps);
  }
}
