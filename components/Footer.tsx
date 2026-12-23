import Link from "next/link";
import { Terminal } from "lucide-react";
import { CREATOR_NAME, DISCORD_INVITE_URL } from "@/lib/site-config";
import { DiscordLogo } from "@/components/DiscordIcon";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface/60 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Terminal className="h-3.5 w-3.5 text-ember" />
            DevLearn
          </span>
          <span className="text-ink-subtle">•</span>
          <span>
            Criado por{" "}
            <strong className="font-semibold text-ink">{CREATOR_NAME}</strong>
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#8A94FF] transition hover:text-[#AEB6FF]"
          >
            <DiscordLogo className="h-3.5 w-3.5" />
            <span>Discord</span>
          </a>
          <Link href="/termos" className="transition hover:text-ink">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="transition hover:text-ink">
            Privacidade
          </Link>
        </nav>
      </div>
    </footer>
  );
}
