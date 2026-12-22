import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "devlearn_session";
export const OAUTH_STATE_COOKIE = "devlearn_oauth_state";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias
const PRACTICE_TOKEN_TTL_SECONDS = 60 * 20; // 20 minutos

export const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  username: true,
  name: true,
  avatarUrl: true,
  bio: true,
  title: true,
  linkedinUrl: true,
  instagramUrl: true,
  githubUrl: true,
  avatarColor: true,
  avatarIcon: true,
  role: true,
  isBanned: true,
  xp: true,
  weeklyXp: true,
  streak: true,
  lives: true,
  maxLives: true,
  lastLifeRest: true,
  createdAt: true,
} as const;

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET precisa estar configurado em produção (mínimo 16 caracteres)."
    );
  }
  return "devlearn-local-dev-secret-change-in-production";
}

function signPayload(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  const sig = createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySignedPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  let expectedSig: string;
  try {
    expectedSig = createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
  } catch {
    return null;
  }

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  const derivedBuf = scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return timingSafeEqual(derivedBuf, originalBuf);
}

export function signSessionToken(userId: string): string {
  const now = Math.floor(Date.now() / 1000);
  return signPayload({
    uid: userId,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  });
}

export function verifySessionToken(token: string): string | null {
  const decoded = verifySignedPayload(token);
  if (!decoded) return null;

  const uid = decoded.uid;
  const exp = decoded.exp;
  if (typeof uid !== "string" || uid.length === 0) return null;
  if (typeof exp !== "number" || !Number.isFinite(exp)) return null;
  if (exp <= Math.floor(Date.now() / 1000)) return null;

  return uid;
}

export function signPracticeChallengeToken(userId: string, lessonId: string): string {
  const now = Math.floor(Date.now() / 1000);
  return signPayload({
    kind: "practice",
    uid: userId,
    lid: lessonId,
    exp: now + PRACTICE_TOKEN_TTL_SECONDS,
  });
}

export function verifyPracticeChallengeToken(
  token: string,
  userId: string,
  lessonId: string
): boolean {
  const decoded = verifySignedPayload(token);
  if (!decoded) return false;

  const exp = decoded.exp;
  if (typeof exp !== "number" || exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  return (
    decoded.kind === "practice" &&
    decoded.uid === userId &&
    decoded.lid === lessonId
  );
}

export function safeEqualStrings(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export function resolveRequestOrigin(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, "");
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (vercelHost && /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(vercelHost)) {
    return `https://${vercelHost}`.replace(/\/+$/, "");
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const rawProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedHost && /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(forwardedHost)) {
    const proto = rawProto === "http" || rawProto === "https" ? rawProto : "https";
    return `${proto}://${forwardedHost}`.replace(/\/+$/, "");
  }

  return new URL(request.url).origin.replace(/\/+$/, "");
}

export function resolveCookieSecure(explicit?: boolean): boolean {
  if (typeof explicit === "boolean") return explicit;
  return (
    process.env.NODE_ENV === "production" &&
    !process.env.NEXT_PUBLIC_APP_URL?.trim().startsWith("http://localhost")
  );
}

export function attachSessionCookie(
  response: NextResponse,
  userId: string,
  options?: { secure?: boolean }
): void {
  const token = signSessionToken(userId);
  const isSecure = resolveCookieSecure(options?.secure);

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  options?: { secure?: boolean }
): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: resolveCookieSecure(options?.secure),
    path: "/",
    maxAge: 0,
  });
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}
