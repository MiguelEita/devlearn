"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Gamepad2,
  Loader2,
  LogIn,
  Play,
  Terminal,
  Trophy,
  UserPlus,
} from "lucide-react";
import { AVATAR_COLORS } from "@/lib/avatar-presets";
import { PixelNpcSprite, PixelPlayerDesk } from "@/components/PixelSprites";

interface AuthScreenProps {
  initialMode?: "login" | "register";
  authError?: string | null;
  googleConfigured: boolean;
  allowDemoLogin?: boolean;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Login com Google indisponível no momento. Entre com seu e-mail e senha abaixo.",
  google_cancelled: "Login com Google cancelado.",
  google_invalid_state: "Sessão de autenticação Google expirada. Tente novamente.",
  google_token_failed: "Não foi possível validar o token com o Google. Tente novamente.",
  google_profile_failed: "Não foi possível verificar os dados da sua conta Google.",
  google_unexpected: "Erro inesperado ao autenticar com o Google. Tente novamente.",
  account_banned:
    "Esta conta foi suspensa pela moderação por violar os Termos de Uso da DevLearn.",
};

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthScreen({
  initialMode = "login",
  authError,
  googleConfigured,
  allowDemoLogin = true,
}: AuthScreenProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  // Login
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Cadastro
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarColor, setAvatarColor] = useState("ember");

  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    authError ? AUTH_ERROR_MESSAGES[authError] ?? "Não foi possível completar o login." : null
  );

  // Sincroniza modo/erro quando o usuário clica nos links "Entrar" / "Criar Conta" da Navbar
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  if (prevInitialMode !== initialMode) {
    setPrevInitialMode(initialMode);
    setMode(initialMode);
    setError(null);
  }

  const [prevAuthError, setPrevAuthError] = useState(authError);
  if (prevAuthError !== authError) {
    setPrevAuthError(authError);
    setError(
      authError ? AUTH_ERROR_MESSAGES[authError] ?? "Não foi possível completar o login." : null
    );
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password: loginPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username,
          email,
          password,
          avatarColor,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível criar sua conta.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setDemoLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Conta demo indisponível.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Erro de conexão ao iniciar modo demo.");
    } finally {
      setDemoLoading(false);
    }
  }

  const selectedHex =
    avatarColor === "emerald"
      ? "#5CB88A"
      : avatarColor === "amber"
        ? "#D9A05B"
        : avatarColor === "sky"
          ? "#6C9EF8"
          : avatarColor === "violet"
            ? "#A78BFA"
            : avatarColor === "rose"
              ? "#D96B83"
              : avatarColor === "cyan"
                ? "#8FA6AD"
                : "#E05A47";

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12 lg:py-8">
      {/* Coluna Esquerda — Apresentação & Diorama 2D Pixel Art */}
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-md border border-ember/35 bg-ember/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ember">
            <Terminal className="h-3.5 w-3.5" />
            <span>DevLearn Studio • Carreira Dev Gamificada</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Aprenda programação como se estivesse dentro de um time de engenharia.
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Domine Lógica de Programação, Python e JavaScript com didática passo a passo, resolva
            chamados reais na sua mesa 2D e evolua de Estagiário até Tech Lead.
          </p>
        </div>

        {/* Mini-palco 2D Pixel Art */}
        <div className="relative flex h-44 items-end justify-between overflow-hidden rounded-xl border border-line-active bg-[#131211] px-6 pb-3 sm:px-10">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 border-t border-line"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />

          <div className="absolute left-4 top-3 z-10 max-w-[270px] rounded-lg border border-line-active bg-surface px-3.5 py-2 font-mono text-[11px] leading-snug text-ink shadow-xl sm:left-6">
            <span className="font-bold text-ember">Marcos (Tech Lead):</span> &ldquo;Sua mesa já
            tá pronta! Faz login aí que temos tickets esperando deploy.&rdquo;
          </div>

          <div className="relative z-10 animate-pixel-bob">
            <PixelNpcSprite npcId="marcos" stepFrame={1} facing="right" size={62} />
          </div>
          <div className="relative z-10">
            <PixelPlayerDesk shirtColor={selectedHex} size={102} />
          </div>
        </div>

        {/* Destaques */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <Gamepad2 className="mb-2 h-4 w-4 text-ember" />
            <p className="text-xs font-bold text-ink">Modo Escritório 2D</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              NPCs pixelizados trazem chamados de código direto na sua mesa.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <BookOpen className="mb-2 h-4 w-4 text-sage" />
            <p className="text-xs font-bold text-ink">3 Trilhas Didáticas</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Lógica, Python (3 Mundos) e JavaScript explicados do zero.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <Trophy className="mb-2 h-4 w-4 text-ochre" />
            <p className="text-xs font-bold text-ink">Ranking &amp; Grupos</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Adicione amigos, crie grupos de estudo e suba na liga semanal.
            </p>
          </div>
        </div>
      </div>

      {/* Coluna Direita — Card de Login / Cadastro */}
      <div className="lg:col-span-5">
        <div className="rounded-xl border border-line-active bg-surface p-6 shadow-2xl">
          {/* Tabs Entrar / Criar Conta */}
          <div className="mb-5 grid grid-cols-2 rounded-lg border border-line bg-canvas p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
                mode === "login" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Entrar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
                mode === "register" ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Criar Conta</span>
            </button>
          </div>

          {/* Botão Google OAuth 2.0 (exibido somente quando configurado) */}
          {googleConfigured && (
            <>
              <a
                href="/api/auth/google"
                className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-line-active bg-elevated px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink/40 hover:bg-hover"
              >
                <GoogleIcon />
                <span>Continuar com Google</span>
              </a>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-line" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                  ou com e-mail e senha
                </span>
                <div className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  E-mail ou @username
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="voce@email.com ou @seuuser"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ink">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>Entrar na Plataforma</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-lg border border-line-active bg-canvas px-3 py-2 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    @Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="seudev"
                    className="w-full rounded-lg border border-line-active bg-canvas px-3 py-2 font-mono text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3 py-2 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Senha (mín. 6 caracteres) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Crie uma senha segura"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3 py-2 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                  Cor do seu personagem
                </span>
                <div className="flex items-center gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAvatarColor(c.id)}
                      title={c.label}
                      className={`h-6 w-6 rounded-full ${c.swatch} transition ${
                        avatarColor === c.id
                          ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface"
                          : "opacity-65 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-ink">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                <span>Criar Conta e Jogar</span>
              </button>
            </form>
          )}

          {/* Acesso Rápido Demo (Dev ou quando habilitado) */}
          {allowDemoLogin && (
            <div className="mt-5 border-t border-line pt-4">
              <button
                type="button"
                disabled={demoLoading}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink disabled:opacity-50"
              >
                {demoLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-sage" />
                )}
                <span>Explorar rápido com conta demo (@devlearner)</span>
              </button>
            </div>
          )}

          <p className="mt-4 text-center text-[11px] text-ink-subtle">
            Ao continuar, você concorda com nossos{" "}
            <Link href="/termos" className="underline hover:text-ink">
              Termos de Uso
            </Link>{" "}
            e{" "}
            <Link href="/privacidade" className="underline hover:text-ink">
              Política de Privacidade
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
