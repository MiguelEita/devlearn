import {
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Bug,
  CalendarDays,
  CheckCircle2,
  Code2,
  Crown,
  Flame,
  Lock,
  MessageSquare,
  Rocket,
  Shield,
  Swords,
  Terminal,
  Users,
} from "lucide-react";
import type {
  AchievementItem,
  ActivityCalendarData,
} from "@/lib/achievements";

interface AchievementsPanelProps {
  achievements: AchievementItem[];
  calendar: ActivityCalendarData;
}

const ACCENT_STYLES: Record<
  AchievementItem["accent"],
  { border: string; iconBg: string; bar: string }
> = {
  ember: {
    border: "border-ember/40 bg-[#1B1413]",
    iconBg: "bg-ember/15 text-ember",
    bar: "bg-ember",
  },
  sage: {
    border: "border-sage/35 bg-[#141916]",
    iconBg: "bg-sage/15 text-sage",
    bar: "bg-sage",
  },
  ochre: {
    border: "border-ochre/35 bg-[#1A1713]",
    iconBg: "bg-ochre/15 text-ochre",
    bar: "bg-ochre",
  },
  cobalt: {
    border: "border-cobalt/35 bg-[#14171D]",
    iconBg: "bg-cobalt/15 text-cobalt",
    bar: "bg-cobalt",
  },
  violet: {
    border: "border-[#A78BFA]/35 bg-[#18151D]",
    iconBg: "bg-[#A78BFA]/15 text-[#C4B5FD]",
    bar: "bg-[#A78BFA]",
  },
};

const HEATMAP_LEVELS: Record<0 | 1 | 2 | 3, string> = {
  0: "bg-[#1C1B1A] border-[#262422]",
  1: "bg-[#4F2922] border-[#66342B]",
  2: "bg-[#9E4133] border-[#B84D3D]",
  3: "bg-[#E05A47] border-[#F27461]",
};

function BadgeGlyph({
  icon,
  className,
}: {
  icon: AchievementItem["icon"];
  className: string;
}) {
  switch (icon) {
    case "book":
      return <BookOpen className={className} />;
    case "rocket":
      return <Rocket className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "brain":
      return <Brain className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "users":
      return <Users className={className} />;
    case "message":
      return <MessageSquare className={className} />;
    case "swords":
      return <Swords className={className} />;
    case "bug":
      return <Bug className={className} />;
    case "award":
      return <Award className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "terminal":
      return <Terminal className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
  }
}

export function AchievementsPanel({
  achievements,
  calendar,
}: AchievementsPanelProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  // Agrupar 84 dias em 12 colunas de 7 dias (estilo GitHub)
  const weeks: Array<typeof calendar.days> = [];
  for (let i = 0; i < calendar.days.length; i += 7) {
    weeks.push(calendar.days.slice(i, i + 7));
  }

  return (
    <div className="space-y-6">
      {/* Calendário de Atividade (Estilo GitHub Contributions) */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-ember" />
            <h2 className="text-sm font-bold text-ink">
              Mapa de Atividade (Últimas 12 Semanas)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
            <span>
              <strong className="text-ink">{calendar.totalActivities}</strong>{" "}
              {calendar.totalActivities === 1 ? "atividade" : "atividades"}
            </span>
            <span>•</span>
            <span>
              <strong className="text-sage">{calendar.activeDays}</strong>{" "}
              {calendar.activeDays === 1 ? "dia ativo" : "dias ativos"}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1.5">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1.5">
                {week.map((day) => (
                  <div
                    key={day.dateKey}
                    title={`${day.label}: ${day.count} ${
                      day.count === 1 ? "atividade" : "atividades"
                    }`}
                    className={`h-3.5 w-3.5 rounded-[3px] border transition hover:scale-125 ${
                      HEATMAP_LEVELS[day.level]
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-ink-subtle">
          <span>Conta lições concluídas, chamados entregues no Escritório 2D e posts.</span>
          <div className="flex items-center gap-1.5">
            <span>Menos</span>
            {([0, 1, 2, 3] as const).map((lvl) => (
              <span
                key={lvl}
                className={`h-3 w-3 rounded-[2px] border ${HEATMAP_LEVELS[lvl]}`}
              />
            ))}
            <span>Mais</span>
          </div>
        </div>
      </section>

      {/* Grid de Conquistas / Medalhas */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-ochre" />
            <h2 className="text-sm font-bold text-ink">Conquistas &amp; Medalhas</h2>
          </div>
          <span className="rounded border border-line-active bg-elevated px-2 py-0.5 font-mono text-xs font-semibold text-ink">
            {unlockedCount}/{achievements.length} desbloqueadas
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {achievements.map((badge) => {
            const style = ACCENT_STYLES[badge.accent];
            const pct = Math.min(100, Math.round((badge.progress / Math.max(1, badge.target)) * 100));

            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                  badge.unlocked
                    ? style.border
                    : "border-line bg-canvas/70 opacity-75"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    badge.unlocked
                      ? style.iconBg
                      : "bg-elevated text-ink-subtle"
                  }`}
                >
                  {badge.unlocked ? (
                    <BadgeGlyph icon={badge.icon} className="h-5 w-5" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-xs font-bold text-ink">
                      {badge.title}
                    </h3>
                    {badge.unlocked ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage" />
                    ) : (
                      <span className="font-mono text-[10px] text-ink-subtle">
                        {badge.progress}/{badge.target}
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                    {badge.description}
                  </p>

                  {!badge.unlocked && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                      <div
                        className={`h-full rounded-full ${style.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
