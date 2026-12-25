import type { NpcSpriteId } from "@/lib/office-tickets";

interface NpcColors {
  hair: string;
  skin: string;
  shirt: string;
  accent: string;
  pants: string;
  glasses?: boolean;
  headset?: boolean;
}

const NPC_PALETTES: Record<NpcSpriteId, NpcColors> = {
  carla: {
    hair: "#3B2318",
    skin: "#F0C5A2",
    shirt: "#E05A47", // Blazer terracota (PM)
    accent: "#EDECE9",
    pants: "#2B2927",
  },
  leo: {
    hair: "#1E1C1A",
    skin: "#D9A47C",
    shirt: "#D9A05B", // Moletom ocre (Designer)
    accent: "#100F0E",
    pants: "#333942",
    headset: true,
  },
  marcos: {
    hair: "#2A2522",
    skin: "#E8BC98",
    shirt: "#6C9EF8", // Camisa cobalto (Tech Lead)
    accent: "#1E293B",
    pants: "#232120",
    glasses: true,
  },
  bia: {
    hair: "#5C2C22",
    skin: "#F2CCA8",
    shirt: "#5CB88A", // Jaqueta sálvia (QA Lead)
    accent: "#EDECE9",
    pants: "#272523",
    glasses: true,
  },
  helena: {
    hair: "#181716",
    skin: "#C9926A",
    shirt: "#A78BFA", // Jaqueta ameixa (CTO)
    accent: "#D9A05B",
    pants: "#1D1B1A",
  },
};

export function PixelNpcSprite({
  npcId,
  stepFrame = 0,
  facing = "right",
  size = 64,
}: {
  npcId: NpcSpriteId;
  stepFrame?: 0 | 1;
  facing?: "right" | "left";
  size?: number;
}) {
  const c = NPC_PALETTES[npcId] ?? NPC_PALETTES.carla;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className="pixel-art shrink-0"
      style={{ transform: facing === "left" ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      {/* Sombra no chão */}
      <rect x="4" y="15" width="8" height="1" fill="#090808" opacity="0.65" />

      {/* Cabelo */}
      <rect x="5" y="1" width="6" height="2" fill={c.hair} />
      <rect x="4" y="2" width="1" height="3" fill={c.hair} />
      <rect x="11" y="2" width="1" height="2" fill={c.hair} />

      {/* Headset (Léo) */}
      {c.headset && (
        <>
          <rect x="4" y="1" width="8" height="1" fill="#E05A47" />
          <rect x="4" y="3" width="1" height="2" fill="#E05A47" />
          <rect x="11" y="3" width="1" height="2" fill="#E05A47" />
        </>
      )}

      {/* Cabeça / Rosto */}
      <rect x="5" y="3" width="6" height="4" fill={c.skin} />
      {/* Olhos olhando para a direita */}
      <rect x="8" y="4" width="1" height="1" fill="#100F0E" />
      <rect x="10" y="4" width="1" height="1" fill="#100F0E" />

      {/* Óculos (Marcos / Bia) */}
      {c.glasses && (
        <>
          <rect x="7" y="4" width="1" height="1" fill="#3D3A36" />
          <rect x="9" y="4" width="1" height="1" fill="#3D3A36" />
          <rect x="7" y="3" width="4" height="1" fill="#3D3A36" opacity="0.55" />
        </>
      )}

      {/* Tronco / Roupa */}
      <rect x="5" y="7" width="6" height="4" fill={c.shirt} />
      <rect x="7" y="7" width="2" height="2" fill={c.accent} />

      {/* Braços (oscilando na caminhada) */}
      {stepFrame === 0 ? (
        <>
          <rect x="4" y="7" width="1" height="3" fill={c.shirt} />
          <rect x="4" y="10" width="1" height="1" fill={c.skin} />
          <rect x="11" y="8" width="1" height="2" fill={c.shirt} />
          <rect x="11" y="10" width="1" height="1" fill={c.skin} />
        </>
      ) : (
        <>
          <rect x="4" y="8" width="1" height="2" fill={c.shirt} />
          <rect x="4" y="10" width="1" height="1" fill={c.skin} />
          <rect x="11" y="7" width="1" height="3" fill={c.shirt} />
          <rect x="11" y="10" width="1" height="1" fill={c.skin} />
        </>
      )}

      {/* Pernas (2-frame walk cycle) */}
      {stepFrame === 0 ? (
        <>
          <rect x="5" y="11" width="2" height="3" fill={c.pants} />
          <rect x="9" y="11" width="2" height="3" fill={c.pants} />
          <rect x="5" y="14" width="3" height="1" fill="#171615" />
          <rect x="9" y="14" width="3" height="1" fill="#171615" />
        </>
      ) : (
        <>
          <rect x="4" y="11" width="2" height="3" fill={c.pants} />
          <rect x="10" y="11" width="2" height="3" fill={c.pants} />
          <rect x="4" y="14" width="3" height="1" fill="#171615" />
          <rect x="10" y="14" width="3" height="1" fill="#171615" />
        </>
      )}
    </svg>
  );
}

export function PixelPlayerDesk({
  shirtColor = "#5CB88A",
  size = 112,
  deskItems = [],
}: {
  shirtColor?: string;
  size?: number;
  deskItems?: string[];
}) {
  const hasPlant = deskItems.includes("plant");
  const hasCoffeePro = deskItems.includes("coffee-pro");
  const hasHeadset = deskItems.includes("headset");
  const hasPoster = deskItems.includes("poster");
  const hasRgbKeyboard = deskItems.includes("rgb-keyboard");
  const hasDualMonitor = deskItems.includes("dual-monitor");
  const hasTrophy = deskItems.includes("trophy");
  const hasCat = deskItems.includes("cat");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 24"
      className="pixel-art shrink-0"
      aria-hidden="true"
    >
      {/* Sombra da mesa */}
      <rect x="2" y="22" width="24" height="2" fill="#080707" opacity="0.65" />

      {/* Cadeira gamer/escritório atrás do player */}
      <rect x="19" y="7" width="4" height="8" fill="#272523" />
      <rect x="20" y="8" width="2" height="6" fill="#E05A47" />
      <rect x="20" y="15" width="2" height="6" fill="#3D3A36" />
      <rect x="18" y="21" width="6" height="1" fill="#3D3A36" />

      {/* Quadro Pixel Art na parede (item da loja) */}
      {hasPoster && (
        <g>
          <rect x="6" y="0" width="6" height="4" fill="#3D3A36" />
          <rect x="7" y="1" width="4" height="2" fill="#18181B" />
          <rect x="7" y="1" width="2" height="1" fill="#E05A47" />
          <rect x="9" y="2" width="2" height="1" fill="#38BDF8" />
        </g>
      )}

      {/* Player sentado digitando */}
      <g className="animate-pixel-type">
        {/* Cabelo + fone */}
        <rect x="15" y="4" width="5" height="2" fill="#1F1C1A" />
        <rect x="19" y="5" width="1" height="3" fill="#1F1C1A" />
        {/* Headset Gamer Neon (item da loja) */}
        {hasHeadset && (
          <g>
            <rect x="15" y="3" width="5" height="1" fill="#22D3EE" />
            <rect x="17" y="6" width="2" height="2" fill="#A78BFA" />
            <rect x="18" y="7" width="1" height="1" fill="#22D3EE" className="animate-pixel-blink" />
          </g>
        )}
        {/* Rosto olhando pro monitor (esquerda) */}
        <rect x="14" y="6" width="5" height="4" fill="#EBC19B" />
        <rect x="15" y="7" width="1" height="1" fill="#100F0E" />
        {/* Camiseta do player */}
        <rect x="15" y="10" width="5" height="5" fill={shirtColor} />
        {/* Braço estendido digitando */}
        <rect x="12" y="11" width="4" height="2" fill={shirtColor} />
        <rect x="11" y="12" width="2" height="1" fill="#EBC19B" />
      </g>

      {/* Fumaça da xícara de café */}
      <g className="animate-pixel-steam">
        <rect x="14" y="8" width="1" height="1" fill={hasCoffeePro ? "#D9A05B" : "#A3A09A"} />
        <rect x="13" y="6" width="1" height="1" fill={hasCoffeePro ? "#F2C679" : "#6C6963"} />
      </g>

      {/* Mesa de madeira escura */}
      <rect x="2" y="13" width="14" height="2" fill="#594333" />
      <rect x="2" y="13" width="14" height="1" fill="#735743" />
      {/* Pernas da mesa */}
      <rect x="3" y="15" width="2" height="7" fill="#2A2826" />
      <rect x="13" y="15" width="2" height="7" fill="#2A2826" />

      {/* Segundo Monitor Ultrawide (item da loja) */}
      {hasDualMonitor && (
        <g>
          <rect x="1" y="6" width="4" height="5" fill="#2A2826" />
          <rect x="2" y="7" width="2" height="3" fill="#0F172A" />
          <rect x="2" y="7" width="2" height="1" fill="#38BDF8" />
          <rect x="2" y="9" width="1" height="1" fill="#A78BFA" className="animate-pixel-blink" />
          <rect x="2" y="11" width="1" height="2" fill="#3D3A36" />
        </g>
      )}

      {/* Monitor Principal Pixelizado com código brilhando */}
      <rect x="5" y="5" width="6" height="6" fill="#2A2826" />
      <rect x="6" y="6" width="4" height="4" fill="#131211" />
      {/* Linhas de código na tela */}
      <rect x="6" y="7" width="3" height="1" fill="#5CB88A" />
      <rect x="6" y="8" width="2" height="1" fill="#E05A47" />
      <rect x="6" y="9" width="3" height="1" fill="#D9A05B" className="animate-pixel-blink" />
      {/* Base do monitor */}
      <rect x="7" y="11" width="1" height="2" fill="#3D3A36" />
      <rect x="5" y="12" width="5" height="1" fill="#3D3A36" />

      {/* Teclado (padrão ou Mecânico RGB da loja) */}
      {hasRgbKeyboard ? (
        <g>
          <rect x="10" y="12" width="1" height="1" fill="#22D3EE" />
          <rect x="11" y="12" width="1" height="1" fill="#F472B6" className="animate-pixel-blink" />
          <rect x="12" y="12" width="1" height="1" fill="#5CB88A" />
        </g>
      ) : (
        <rect x="10" y="12" width="3" height="1" fill="#6C6963" />
      )}

      {/* Suculenta Pixelada (item da loja) */}
      {hasPlant && (
        <g>
          <rect x="2" y="11" width="2" height="2" fill="#B86B43" />
          <rect x="2" y="10" width="2" height="1" fill="#5CB88A" />
          <rect x="3" y="9" width="1" height="1" fill="#7AD4A6" />
        </g>
      )}

      {/* Gatinho Debug Pixel Art (item da loja) */}
      {hasCat && (
        <g>
          {/* Corpo laranja sentado embaixo/lado da mesa */}
          <rect x="6" y="19" width="4" height="3" fill="#E5984A" />
          <rect x="7" y="17" width="3" height="2" fill="#F2B16D" />
          {/* Orelhinhas */}
          <rect x="7" y="16" width="1" height="1" fill="#E5984A" />
          <rect x="9" y="16" width="1" height="1" fill="#E5984A" />
          {/* Olhinhos */}
          <rect x="8" y="18" width="1" height="1" fill="#100F0E" />
          {/* Rabinho */}
          <rect x="5" y="18" width="1" height="2" fill="#E5984A" className="animate-pixel-bob" />
        </g>
      )}

      {/* Troféu Dourado na mesa (item da loja) */}
      {hasTrophy && (
        <g>
          <rect x="23" y="18" width="3" height="2" fill="#D9A05B" />
          <rect x="24" y="20" width="1" height="1" fill="#F2C679" />
          <rect x="23" y="21" width="3" height="1" fill="#735743" />
          <rect x="24" y="18" width="1" height="1" fill="#FEF08A" className="animate-pixel-blink" />
        </g>
      )}

      {/* Xícara de café na mesa (padrão ou Caneca Dourada Turbo) */}
      <rect x="13" y="11" width="2" height="2" fill={hasCoffeePro ? "#D9A05B" : "#EDECE9"} />
      <rect x="15" y="11" width="1" height="1" fill={hasCoffeePro ? "#F2C679" : "#A3A09A"} />
    </svg>
  );
}

export function PixelOfficeProps() {
  return (
    <>
      {/* Rack de Servidor com LEDs piscando */}
      <svg
        width="36"
        height="64"
        viewBox="0 0 12 22"
        className="pixel-art"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="10" height="20" fill="#1D1B1A" />
        <rect x="2" y="2" width="8" height="4" fill="#272523" />
        <rect x="3" y="3" width="1" height="1" fill="#5CB88A" className="animate-pixel-blink" />
        <rect x="5" y="3" width="4" height="1" fill="#3D3A36" />
        <rect x="2" y="7" width="8" height="4" fill="#272523" />
        <rect x="3" y="8" width="1" height="1" fill="#E05A47" />
        <rect x="5" y="8" width="4" height="1" fill="#3D3A36" />
        <rect x="2" y="12" width="8" height="4" fill="#272523" />
        <rect x="3" y="13" width="1" height="1" fill="#D9A05B" className="animate-pixel-blink" />
        <rect x="5" y="13" width="4" height="1" fill="#3D3A36" />
        <rect x="2" y="17" width="8" height="3" fill="#141312" />
      </svg>

      {/* Vaso de planta pixel art */}
      <svg
        width="32"
        height="40"
        viewBox="0 0 10 13"
        className="pixel-art"
        aria-hidden="true"
      >
        <rect x="4" y="1" width="2" height="4" fill="#5CB88A" />
        <rect x="2" y="3" width="2" height="3" fill="#46966D" />
        <rect x="6" y="2" width="2" height="4" fill="#6CC99A" />
        <rect x="3" y="6" width="4" height="2" fill="#46966D" />
        <rect x="2" y="8" width="6" height="1" fill="#C97B53" />
        <rect x="3" y="9" width="4" height="3" fill="#A65E3A" />
      </svg>
    </>
  );
}
