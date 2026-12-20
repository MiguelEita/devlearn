import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  OAUTH_STATE_COOKIE,
  resolveRequestOrigin,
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

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = resolveRequestOrigin(request);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(`${origin}/?authError=google_cancelled`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/?authError=google_not_configured`);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  if (!code || !returnedState || !expectedState || returnedState !== expectedState) {
    return NextResponse.redirect(`${origin}/?authError=google_invalid_state`);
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
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/?authError=google_token_failed`);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/?authError=google_token_failed`);
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileRes.ok) {
      return NextResponse.redirect(`${origin}/?authError=google_profile_failed`);
    }

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };

    if (!profile.sub || !profile.email) {
      return NextResponse.redirect(`${origin}/?authError=google_profile_failed`);
    }

    const email = profile.email.toLowerCase();

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId: profile.sub }, { email }],
      },
    });

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId ?? profile.sub,
          avatarUrl: user.avatarUrl ?? profile.picture ?? null,
          name: user.name ?? profile.name ?? null,
        },
      });
    } else {
      const baseUsername = buildBaseUsername(email, profile.name);
      const conflict = await prisma.user.findUnique({ where: { username: baseUsername } });
      const uniqueUsername = conflict
        ? `${baseUsername}${Math.floor(100 + Math.random() * 900)}`
        : baseUsername;

      user = await prisma.user.create({
        data: {
          email,
          googleId: profile.sub,
          username: uniqueUsername,
          name: profile.name || uniqueUsername,
          avatarUrl: profile.picture || null,
          avatarColor: "ember",
          avatarIcon: "code",
          title: "Code Explorer",
          xp: 0,
          weeklyXp: 0,
          streak: 1,
          lives: 5,
          maxLives: 5,
        },
      });
    }

    revalidatePath("/");
    const response = NextResponse.redirect(`${origin}/`);
    response.cookies.set(OAUTH_STATE_COOKIE, "", {
      path: "/",
      maxAge: 0,
      secure: origin.startsWith("https://"),
    });
    attachSessionCookie(response, user.id, { secure: origin.startsWith("https://") });
    return response;
  } catch (error) {
    console.error("Erro em GET /api/auth/google/callback:", error);
    return NextResponse.redirect(`${origin}/?authError=google_unexpected`);
  }
}
