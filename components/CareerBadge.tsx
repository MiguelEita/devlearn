import { Briefcase } from "lucide-react";
import { getCareerRank } from "@/lib/office-tickets";

const ACCENT_STYLES = {
  muted: "border-line bg-elevated text-ink-muted",
  sage: "border-sage/35 bg-sage/10 text-sage",
  ochre: "border-ochre/40 bg-ochre/10 text-ochre",
  ember: "border-ember/40 bg-ember/15 text-ember",
  violet: "border-violet-400/40 bg-violet-500/15 text-violet-300",
} as const;

export function CareerBadge({
  completedTickets,
  compact = false,
}: {
  completedTickets: number;
  compact?: boolean;
}) {
  const rank = getCareerRank(completedTickets);
  const style = ACCENT_STYLES[rank.accent];

  return (
    <span
      title={`Cargo no Escritório DevLearn: ${rank.role} (${completedTickets} chamados entregues)`}
      className={`inline-flex items-center gap-1 rounded-md border font-mono font-bold uppercase tracking-wide ${style} ${
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]"
      }`}
    >
      <Briefcase className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
      <span>{compact ? rank.shortBadge : rank.role}</span>
    </span>
  );
}
