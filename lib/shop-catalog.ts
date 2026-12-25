export type ShopItemCategory = "consumable" | "desk" | "frame" | "title";

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopItemCategory;
  price: number;
  badge?: string;
  maxStack?: number;
  /** ID visual usado no PixelPlayerDesk ou UserAvatar */
  visualKey?: string;
  /** Texto exibido como título oficial no perfil do usuário */
  titleLabel?: string;
}

export const DEFAULT_USER_TITLE = "Dev Aprendiz";

export const SHOP_ITEMS: ShopItem[] = [
  // Consumíveis
  {
    id: "streak-freeze",
    name: "Congelamento de Ofensiva",
    description:
      "Protege sua ofensiva automaticamente se você esquecer de estudar por 1 dia (máx. 3 guardados).",
    category: "consumable",
    price: 80,
    badge: "Mais útil",
    maxStack: 3,
  },
  {
    id: "streak-freeze-pack",
    name: "Pacote 2x Freeze",
    description:
      "Leve 2 Congelamentos de Ofensiva com desconto de 20 DevCoins (requer até 1 guardado).",
    category: "consumable",
    price: 140,
    badge: "-20 coins",
    maxStack: 3,
  },
  {
    id: "life-plus-1",
    name: "Café Expresso (+1 Vida)",
    description: "Recupera imediatamente +1 vida para voltar aos chamados e lições.",
    category: "consumable",
    price: 40,
  },
  {
    id: "life-full",
    name: "Recarga Total de Vidas",
    description: "Enche todas as suas vidas (5/5) instantaneamente.",
    category: "consumable",
    price: 110,
    badge: "Economize",
  },

  // Itens Pixel Art da Mesa 2D
  {
    id: "desk-plant",
    name: "Suculenta Pixelada",
    description: "Um vasinho verde estiloso na sua mesa do Modo Escritório 2D.",
    category: "desk",
    price: 60,
    visualKey: "plant",
  },
  {
    id: "desk-coffee-pro",
    name: "Caneca Dourada Turbo",
    description: "Caneca especial de café dourada com vapor constante na sua mesa 2D.",
    category: "desk",
    price: 90,
    visualKey: "coffee-pro",
  },
  {
    id: "desk-headset",
    name: "Headset Gamer Neon",
    description: "Fone de ouvido neon estiloso equipado no seu dev no Escritório 2D.",
    category: "desk",
    price: 100,
    visualKey: "headset",
  },
  {
    id: "desk-poster",
    name: "Quadro Pixel Art",
    description: "Um mini quadro decorativo brilhante na parede acima da sua mesa 2D.",
    category: "desk",
    price: 110,
    visualKey: "poster",
  },
  {
    id: "desk-rgb-keyboard",
    name: "Teclado Mecânico RGB",
    description: "Teclado gamer iluminado com LEDs neon na sua estação de trabalho 2D.",
    category: "desk",
    price: 120,
    visualKey: "rgb-keyboard",
  },
  {
    id: "desk-dual-monitor",
    name: "Monitor Duplo Ultrawide",
    description: "Adiciona um segundo monitor de logs e métricas ao lado do principal.",
    category: "desk",
    price: 160,
    badge: "Setup Pro",
    visualKey: "dual-monitor",
  },
  {
    id: "desk-trophy",
    name: "Troféu Dourado",
    description: "Um troféu reluzente de destaque no canto da sua mesa de dev.",
    category: "desk",
    price: 190,
    badge: "Destaque",
    visualKey: "trophy",
  },
  {
    id: "desk-cat",
    name: "Gatinho Debug (Pet 2D)",
    description: "Um gatinho pixel art fofo que fica na sua mesa acompanhando seus deploys!",
    category: "desk",
    price: 220,
    badge: "Favorito",
    visualKey: "cat",
  },

  // Títulos Exclusivos de Perfil
  {
    id: "title-bug-hunter",
    name: "Título: Caçador de Bugs",
    description:
      "Exiba o título \"Caçador de Bugs\" no seu perfil público, Ranking e Comunidade.",
    category: "title",
    price: 90,
    titleLabel: "Caçador de Bugs",
  },
  {
    id: "title-coffee-master",
    name: "Título: Mestre do Café",
    description: "Para quem transforma cafeína em código limpo todos os dias.",
    category: "title",
    price: 100,
    titleLabel: "Mestre do Café",
  },
  {
    id: "title-friday-deploy",
    name: "Título: Deploy na Sexta",
    description: "Só para devs corajosos que sobem feature em produção às 17h59 de sexta.",
    category: "title",
    price: 130,
    badge: "Corajoso",
    titleLabel: "Deploy na Sexta",
  },
  {
    id: "title-regex-tamer",
    name: "Título: Domador de Regex",
    description: "Mostre para a comunidade que você entende até expressões regulares.",
    category: "title",
    price: 150,
    titleLabel: "Domador de Regex",
  },
  {
    id: "title-fullstack-arch",
    name: "Título: Arquiteto Fullstack",
    description: "Selo de prestígio para quem domina do banco de dados até a interface.",
    category: "title",
    price: 180,
    badge: "Sênior",
    titleLabel: "Arquiteto Fullstack",
  },
  {
    id: "title-code-legend",
    name: "Título: Lenda do Código",
    description: "O título mais raro e prestigiado da Loja DevLearn.",
    category: "title",
    price: 260,
    badge: "Lendário",
    titleLabel: "Lenda do Código",
  },

  // Molduras de Avatar
  {
    id: "frame-gold",
    name: "Moldura Ouro",
    description: "Anel dourado brilhante ao redor do seu avatar no Ranking e Comunidade.",
    category: "frame",
    price: 140,
    visualKey: "gold",
  },
  {
    id: "frame-ember",
    name: "Moldura Chama",
    description: "Anel laranja-fogo vibrante destacando seu perfil de dev raiz.",
    category: "frame",
    price: 140,
    visualKey: "ember",
  },
  {
    id: "frame-emerald",
    name: "Moldura Matrix",
    description: "Halo verde-terminal inspirado em código clássico de mainframe.",
    category: "frame",
    price: 150,
    visualKey: "emerald",
  },
  {
    id: "frame-neon",
    name: "Moldura Neon Ciano",
    description: "Borda luminosa estilo cyberpunk ao redor da sua foto.",
    category: "frame",
    price: 180,
    visualKey: "neon",
  },
  {
    id: "frame-crimson",
    name: "Moldura Rubi P1",
    description: "Brilho carmesim intenso digno de quem resolve incidentes P1 em minutos.",
    category: "frame",
    price: 200,
    badge: "Rara",
    visualKey: "crimson",
  },
  {
    id: "frame-violet",
    name: "Moldura Tech Lead",
    description: "Aura violeta premium exclusiva para veteranos do DevLearn.",
    category: "frame",
    price: 240,
    badge: "Exclusiva",
    visualKey: "violet",
  },
];

export const VALID_FRAME_KEYS = new Set([
  "gold",
  "ember",
  "emerald",
  "neon",
  "crimson",
  "violet",
]);
export const VALID_DESK_KEYS = new Set([
  "plant",
  "coffee-pro",
  "headset",
  "poster",
  "rgb-keyboard",
  "dual-monitor",
  "trophy",
  "cat",
]);
export const VALID_TITLE_IDS = new Set(
  SHOP_ITEMS.filter((i) => i.category === "title").map((i) => i.id)
);

export function getShopItemById(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}

export function parseEquippedDeskItems(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is string => typeof item === "string" && VALID_DESK_KEYS.has(item)
    );
  } catch {
    return [];
  }
}

export const AVATAR_FRAME_STYLES: Record<string, string> = {
  gold: "ring-2 ring-ochre shadow-[0_0_14px_rgba(217,160,91,0.55)]",
  ember: "ring-2 ring-ember shadow-[0_0_14px_rgba(224,90,71,0.6)]",
  emerald: "ring-2 ring-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.6)]",
  neon: "ring-2 ring-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.55)]",
  crimson: "ring-2 ring-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.65)]",
  violet: "ring-2 ring-violet-400 shadow-[0_0_16px_rgba(167,139,250,0.65)]",
};
