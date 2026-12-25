export const DISCORD_INVITE_URL = "https://discord.gg/YJzbPmU2c";
export const CREATOR_NAME = "Miguel Vieira";
export const CREATOR_INSTAGRAM_URL =
  "https://www.instagram.com/miguel.eita?dmpr=MWprZDhubThnanVmZg==";

// E-mails com permissão automática de administrador (além de role === "ADMIN" no banco)
const DEFAULT_ADMIN_EMAILS = ["miguellourenco022@gmail.com"];

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const allowed = new Set([...DEFAULT_ADMIN_EMAILS, ...envList]);
  return allowed.has(normalized);
}

export function isUserAdmin(user: { role?: string; email?: string | null } | null): boolean {
  if (!user) return false;
  return user.role === "ADMIN" || isAdminEmail(user.email);
}

/**
 * Normaliza links sociais (GitHub, LinkedIn, Instagram) aceitando tanto
 * @usuario / handle quanto URL completa, sempre garantindo protocolo https://
 * e domínio correspondente.
 */
export function normalizeSocialUrl(
  platform: "github" | "linkedin" | "instagram",
  raw: unknown
): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const withoutAt = trimmed.replace(/^@+/, "");

  // Se o usuário digitou apenas o @handle/caminho (sem protocolo e sem domínio)
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.includes(".")) {
    const cleanHandle = withoutAt.replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9._/-]/g, "");
    if (!cleanHandle) return null;

    if (platform === "github") {
      return `https://github.com/${cleanHandle.slice(0, 60)}`;
    }
    if (platform === "instagram") {
      return `https://instagram.com/${cleanHandle.slice(0, 60)}`;
    }
    // LinkedIn aceita "in/usuario" ou apenas "usuario"
    const liPath = cleanHandle.startsWith("in/") ? cleanHandle : `in/${cleanHandle}`;
    return `https://www.linkedin.com/${liPath.slice(0, 100)}`;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password) return null;

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (platform === "github" && host !== "github.com") return null;
    if (platform === "instagram" && host !== "instagram.com") return null;
    if (platform === "linkedin" && host !== "linkedin.com" && !host.endsWith(".linkedin.com")) {
      return null;
    }

    parsed.protocol = "https:";
    return parsed.toString().slice(0, 300);
  } catch {
    return null;
  }
}

export const MAX_AVATAR_DATA_URL_LENGTH = 180_000; // ~135 KB em base64 (imagem 256x256 comprimida)

export function validateAvatarValue(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Aceita foto enviada da galeria (redimensionada no cliente para JPEG/PNG/WebP — nunca SVG!)
  if (trimmed.startsWith("data:image/")) {
    if (trimmed.length > MAX_AVATAR_DATA_URL_LENGTH) {
      return null;
    }
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  // Ou URL HTTPS externa válida
  try {
    const parsed = new URL(trimmed);
    const allowedProtocols =
      process.env.NODE_ENV === "production" ? ["https:"] : ["https:", "http:"];
    if (!allowedProtocols.includes(parsed.protocol)) return null;
    if (parsed.username || parsed.password) return null;
    return parsed.toString().slice(0, 500);
  } catch {
    return null;
  }
}
