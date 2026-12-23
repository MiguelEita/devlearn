import { OFFICE_TICKETS } from "@/lib/office-tickets";
import { getBrazilDateKey, getBrazilDateParts } from "@/lib/streak";

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon:
    | "book"
    | "rocket"
    | "flame"
    | "crown"
    | "brain"
    | "shield"
    | "users"
    | "message"
    | "swords"
    | "bug"
    | "award"
    | "code"
    | "terminal"
    | "briefcase";
  unlocked: boolean;
  progress: number;
  target: number;
  accent: "ember" | "sage" | "ochre" | "cobalt" | "violet";
}

export interface ActivityDayCell {
  dateKey: string; // YYYY-MM-DD (America/Sao_Paulo)
  label: string; // e.g., "15 dez"
  count: number;
  level: 0 | 1 | 2 | 3;
}

export interface ActivityCalendarData {
  days: ActivityDayCell[]; // 84 dias (12 semanas)
  totalActivities: number;
  activeDays: number;
}

export interface AchievementInput {
  completedLessonsCount: number;
  logicCompletedCount: number;
  logicTotalCount: number;
  pythonCompletedCount?: number;
  pythonTotalCount?: number;
  jsCompletedCount?: number;
  jsTotalCount?: number;
  completedTicketCodes: string[];
  streak: number;
  friendsCount: number;
  groupsCount: number;
  postsCount: number;
  commentsCount?: number;
  duelWinsCount?: number;
  dailyBugWinsCount?: number;
  certificatesCount?: number;
}

const SENIOR_TICKET_CODES = new Set(
  OFFICE_TICKETS.filter((t) => t.difficulty === "SENIOR").map((t) => t.code)
);

export function computeUserAchievements(input: AchievementInput): AchievementItem[] {
  const ticketsCount = input.completedTicketCodes.length;
  const hasSeniorTicket = input.completedTicketCodes.some((code) =>
    SENIOR_TICKET_CODES.has(code)
  );
  const logicTarget = Math.max(1, input.logicTotalCount || 8);
  const pythonTotal = input.pythonTotalCount ?? 0;
  const pythonCompleted = input.pythonCompletedCount ?? 0;
  const jsTotal = input.jsTotalCount ?? 0;
  const jsCompleted = input.jsCompletedCount ?? 0;
  const commentsCount = input.commentsCount ?? 0;
  const duelWinsCount = input.duelWinsCount ?? 0;
  const dailyBugWinsCount = input.dailyBugWinsCount ?? 0;
  const certificatesCount = input.certificatesCount ?? 0;

  const socialProgress =
    Math.min(2, input.friendsCount) + Math.min(1, input.groupsCount);

  return [
    {
      id: "first-lesson",
      title: "Primeiro Passo",
      description: "Conclua sua primeira lição em qualquer trilha.",
      icon: "book",
      unlocked: input.completedLessonsCount >= 1,
      progress: Math.min(1, input.completedLessonsCount),
      target: 1,
      accent: "sage",
    },
    {
      id: "first-deploy",
      title: "Primeiro Deploy",
      description: "Entregue seu primeiro chamado no Modo Escritório 2D.",
      icon: "rocket",
      unlocked: ticketsCount >= 1,
      progress: Math.min(1, ticketsCount),
      target: 1,
      accent: "ember",
    },
    {
      id: "streak-3",
      title: "Ritmo Constante",
      description: "Alcance 3 dias seguidos de ofensiva.",
      icon: "flame",
      unlocked: input.streak >= 3,
      progress: Math.min(3, input.streak),
      target: 3,
      accent: "ochre",
    },
    {
      id: "streak-7",
      title: "Imparável (7 Dias)",
      description: "Mantenha uma ofensiva de 7 dias estudando.",
      icon: "crown",
      unlocked: input.streak >= 7,
      progress: Math.min(7, input.streak),
      target: 7,
      accent: "ochre",
    },
    {
      id: "duel-king",
      title: "Rei da Arena X1",
      description: "Vença 3 duelos 1v1 contra outros devs.",
      icon: "swords",
      unlocked: duelWinsCount >= 3,
      progress: Math.min(3, duelWinsCount),
      target: 3,
      accent: "ember",
    },
    {
      id: "bug-hunter",
      title: "Caçador de Bugs",
      description: "Acerte 3 edições do Desafio Diário (Bug do Dia).",
      icon: "bug",
      unlocked: dailyBugWinsCount >= 3,
      progress: Math.min(3, dailyBugWinsCount),
      target: 3,
      accent: "ochre",
    },
    {
      id: "logic-master",
      title: "Mestre em Lógica",
      description: "Conclua todas as lições de Lógica de Programação.",
      icon: "brain",
      unlocked: input.logicTotalCount > 0 && input.logicCompletedCount >= logicTarget,
      progress: Math.min(logicTarget, input.logicCompletedCount),
      target: logicTarget,
      accent: "cobalt",
    },
    {
      id: "python-master",
      title: "Mestre de Python",
      description: "Conclua 100% da trilha oficial de Python do Zero.",
      icon: "terminal",
      unlocked: pythonTotal > 0 && pythonCompleted >= pythonTotal,
      progress: Math.min(Math.max(1, pythonTotal || 6), pythonCompleted),
      target: Math.max(1, pythonTotal || 6),
      accent: "sage",
    },
    {
      id: "js-master",
      title: "Mestre de JavaScript",
      description: "Conclua 100% da trilha de Fundamentos de JavaScript.",
      icon: "code",
      unlocked: jsTotal > 0 && jsCompleted >= jsTotal,
      progress: Math.min(Math.max(1, jsTotal || 6), jsCompleted),
      target: Math.max(1, jsTotal || 6),
      accent: "ochre",
    },
    {
      id: "certified-dev",
      title: "Formado & Certificado",
      description: "Emita seu primeiro certificado verificável no DevLearn.",
      icon: "award",
      unlocked: certificatesCount >= 1,
      progress: Math.min(1, certificatesCount),
      target: 1,
      accent: "violet",
    },
    {
      id: "senior-dev",
      title: "Deploy Sênior P1",
      description: "Resolva um chamado Sênior em produção no Escritório.",
      icon: "shield",
      unlocked: hasSeniorTicket,
      progress: hasSeniorTicket ? 1 : 0,
      target: 1,
      accent: "violet",
    },
    {
      id: "tech-lead",
      title: "Tech Lead da Firma",
      description: "Entregue 10 chamados e alcance o cargo máximo no Escritório.",
      icon: "briefcase",
      unlocked: ticketsCount >= 10,
      progress: Math.min(10, ticketsCount),
      target: 10,
      accent: "violet",
    },
    {
      id: "social-dev",
      title: "Espírito de Equipe",
      description: "Adicione 2 amigos e participe de pelo menos 1 grupo privado.",
      icon: "users",
      unlocked: input.friendsCount >= 2 && input.groupsCount >= 1,
      progress: socialProgress,
      target: 3,
      accent: "sage",
    },
    {
      id: "community-mentor",
      title: "Mentor da Comunidade",
      description: "Faça 5 comentários ajudando ou debatendo com outros devs.",
      icon: "message",
      unlocked: commentsCount >= 5,
      progress: Math.min(5, commentsCount),
      target: 5,
      accent: "cobalt",
    },
  ];
}

const PT_MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export function buildActivityCalendar(
  timestamps: Date[],
  totalDays = 84
): ActivityCalendarData {
  const countsByDay = new Map<string, number>();

  for (const ts of timestamps) {
    const key = getBrazilDateKey(ts);
    countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
  }

  const todayParts = getBrazilDateParts(new Date());
  const endDateUtc = new Date(
    Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day)
  );

  const days: ActivityDayCell[] = [];
  let totalActivities = 0;
  let activeDays = 0;

  for (let offset = totalDays - 1; offset >= 0; offset--) {
    const cellDate = new Date(endDateUtc.getTime() - offset * 24 * 60 * 60 * 1000);
    const y = cellDate.getUTCFullYear();
    const m = cellDate.getUTCMonth() + 1;
    const d = cellDate.getUTCDate();
    const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    const count = countsByDay.get(key) ?? 0;
    const level: 0 | 1 | 2 | 3 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3;

    if (count > 0) {
      totalActivities += count;
      activeDays += 1;
    }

    const label = `${String(d).padStart(2, "0")} ${PT_MONTHS[m - 1] ?? ""}`;

    days.push({
      dateKey: key,
      label,
      count,
      level,
    });
  }

  return {
    days,
    totalActivities,
    activeDays,
  };
}
