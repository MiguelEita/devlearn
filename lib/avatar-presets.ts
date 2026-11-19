export interface AvatarColorPreset {
  id: string;
  label: string;
  bg: string;
  ring: string;
  banner: string;
  badge: string;
  swatch: string;
}

export const AVATAR_COLORS: AvatarColorPreset[] = [
  {
    id: "ember",
    label: "Terracota",
    bg: "bg-[#E05A47]",
    ring: "ring-[#E05A47]/35",
    banner: "bg-[#1A1514] border-[#E05A47]/25",
    badge: "border-[#E05A47]/35 bg-[#E05A47]/10 text-[#F08878]",
    swatch: "bg-[#E05A47]",
  },
  {
    id: "emerald",
    label: "Sálvia",
    bg: "bg-[#5CB88A]",
    ring: "ring-[#5CB88A]/35",
    banner: "bg-[#141A17] border-[#5CB88A]/25",
    badge: "border-[#5CB88A]/35 bg-[#5CB88A]/10 text-[#7AD0A5]",
    swatch: "bg-[#5CB88A]",
  },
  {
    id: "amber",
    label: "Ocre",
    bg: "bg-[#D9A05B]",
    ring: "ring-[#D9A05B]/35",
    banner: "bg-[#1A1713] border-[#D9A05B]/25",
    badge: "border-[#D9A05B]/35 bg-[#D9A05B]/10 text-[#E5B87E]",
    swatch: "bg-[#D9A05B]",
  },
  {
    id: "sky",
    label: "Cobalto",
    bg: "bg-[#6C9EF8]",
    ring: "ring-[#6C9EF8]/35",
    banner: "bg-[#14171D] border-[#6C9EF8]/25",
    badge: "border-[#6C9EF8]/35 bg-[#6C9EF8]/10 text-[#92B8FA]",
    swatch: "bg-[#6C9EF8]",
  },
  {
    id: "violet",
    label: "Ameixa",
    bg: "bg-[#A78BFA]",
    ring: "ring-[#A78BFA]/35",
    banner: "bg-[#18151D] border-[#A78BFA]/25",
    badge: "border-[#A78BFA]/35 bg-[#A78BFA]/10 text-[#C4B5FD]",
    swatch: "bg-[#A78BFA]",
  },
  {
    id: "rose",
    label: "Vinho",
    bg: "bg-[#D96B83]",
    ring: "ring-[#D96B83]/35",
    banner: "bg-[#1B1416] border-[#D96B83]/25",
    badge: "border-[#D96B83]/35 bg-[#D96B83]/10 text-[#E88FA2]",
    swatch: "bg-[#D96B83]",
  },
  {
    id: "cyan",
    label: "Ardósia",
    bg: "bg-[#8FA6AD]",
    ring: "ring-[#8FA6AD]/35",
    banner: "bg-[#151819] border-[#8FA6AD]/25",
    badge: "border-[#8FA6AD]/35 bg-[#8FA6AD]/10 text-[#B4C6CC]",
    swatch: "bg-[#8FA6AD]",
  },
];

export const AVATAR_ICONS = [
  { id: "code", label: "Code" },
  { id: "rocket", label: "Rocket" },
  { id: "terminal", label: "Terminal" },
  { id: "cpu", label: "CPU" },
  { id: "flame", label: "Flame" },
  { id: "sparkles", label: "Lab" },
  { id: "trophy", label: "Trophy" },
  { id: "shield", label: "Shield" },
] as const;

export const PROFILE_TITLE_PRESETS = [
  "Code Explorer",
  "Frontend Craft",
  "Backend Architect",
  "Fullstack Builder",
  "Bug Hunter",
  "Systems Dev",
  "Data Engineer",
  "Streak Master",
];

export function getAvatarColorPreset(colorId?: string | null): AvatarColorPreset {
  return AVATAR_COLORS.find((c) => c.id === colorId) ?? AVATAR_COLORS[0];
}

export interface WeeklyLeagueInfo {
  name: string;
  tier: string;
  accent: string;
  minXp: number;
  nextLeagueName: string | null;
  nextLeagueXp: number | null;
}

export function getWeeklyLeague(weeklyXp: number): WeeklyLeagueInfo {
  if (weeklyXp >= 500) {
    return {
      name: "Liga Obsidiana",
      tier: "OBSIDIAN",
      accent: "text-[#E5B87E] border-[#D9A05B]/40 bg-[#D9A05B]/10",
      minXp: 500,
      nextLeagueName: null,
      nextLeagueXp: null,
    };
  }
  if (weeklyXp >= 300) {
    return {
      name: "Liga Cobalto",
      tier: "COBALT",
      accent: "text-[#92B8FA] border-[#6C9EF8]/35 bg-[#6C9EF8]/10",
      minXp: 300,
      nextLeagueName: "Liga Obsidiana",
      nextLeagueXp: 500,
    };
  }
  if (weeklyXp >= 150) {
    return {
      name: "Liga Ouro",
      tier: "GOLD",
      accent: "text-[#E5B87E] border-[#D9A05B]/35 bg-[#D9A05B]/10",
      minXp: 150,
      nextLeagueName: "Liga Cobalto",
      nextLeagueXp: 300,
    };
  }
  if (weeklyXp >= 60) {
    return {
      name: "Liga Prata",
      tier: "SILVER",
      accent: "text-[#D4D1CA] border-[#6C6963]/45 bg-[#2A2826]",
      minXp: 60,
      nextLeagueName: "Liga Ouro",
      nextLeagueXp: 150,
    };
  }
  return {
    name: "Liga Bronze",
    tier: "BRONZE",
    accent: "text-[#E09F7D] border-[#C97B53]/35 bg-[#C97B53]/10",
    minXp: 0,
    nextLeagueName: "Liga Prata",
    nextLeagueXp: 60,
  };
}
