import Link from "next/link";
import { Terminal } from "lucide-react";
import {
  CREATOR_INSTAGRAM_URL,
  CREATOR_NAME,
  DISCORD_INVITE_URL,
} from "@/lib/site-config";
import { DiscordLogo } from "@/components/DiscordIcon";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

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
          <span className="inline-flex items-center gap-1.5">
            <span>Criado por</span>
            <a
              href={CREATOR_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={`Instagram de ${CREATOR_NAME}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-active bg-elevated px-2.5 py-0.5 font-semibold text-ink transition hover:border-rose-400/60 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <InstagramIcon className="h-3.5 w-3.5 text-rose-400" />
              <span>{CREATOR_NAME}</span>
            </a>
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
