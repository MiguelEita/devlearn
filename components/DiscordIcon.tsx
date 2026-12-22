import { ExternalLink, Headphones } from "lucide-react";
import { DISCORD_INVITE_URL } from "@/lib/site-config";

export function DiscordLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

export function DiscordStudyBanner() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[#5865F2]/35 bg-[#151624] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#5865F2]/40 bg-[#5865F2]/15 text-[#8A94FF]">
          <DiscordLogo className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-ink">
              Discord Oficial da Comunidade DevLearn
            </h2>
            <span className="inline-flex items-center gap-1 rounded border border-[#5865F2]/35 bg-[#5865F2]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A5ADFF]">
              <Headphones className="h-2.5 w-2.5" />
              Salas de Estudo &amp; Voz
            </span>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            Entre nas salas de estudo em conjunto, tire dúvidas ao vivo, faça pair programming e
            bata papo com outros devs da plataforma.
          </p>
        </div>
      </div>

      <a
        href={DISCORD_INVITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#5865F2] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4752C4]"
      >
        <DiscordLogo className="h-4 w-4" />
        <span>Entrar no Discord</span>
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
