/**
 * Mensagens humorísticas e variadas para o Modo Escritório 2D quando o usuário
 * quebra produção em um deploy (limite de 5 vidas = 5 strikes até a "demissão").
 *
 * Mantém um histórico curto para evitar repetir frases em tentativas seguidas.
 */

export interface OfficeWarningMessage {
  headline: string;
  speech: string;
  badge: string;
}

export interface OfficeDefeatMessage {
  title: string;
  subtitle: string;
  speech: string;
  hrNote: string;
}

// Avisos progressivos ao perder vidas (strikes 1 a 4 — ainda restam vidas)
const STRIKE_POOLS: Record<1 | 2 | 3 | 4, OfficeWarningMessage[]> = {
  1: [
    {
      headline: "Aviso 1/5 — Alerta no Slack",
      badge: "STRIKE 1/5",
      speech:
        "Ei, calma! O deploy quebrou a staging e o bot do Slack começou a apitar. Ainda temos 4 vidas — respira fundo, roda o 'Testar Localmente' e tenta de novo!",
    },
    {
      headline: "Aviso 1/5 — Bug em Produção",
      badge: "STRIKE 1/5",
      speech:
        "Acontece até com Sênior! O cliente viu uma tela estranha por 3 segundos, mas a gente reverteu a tempo. Dá uma olhada nos critérios de aceite!",
    },
    {
      headline: "Aviso 1/5 — Rollback Rápido",
      badge: "STRIKE 1/5",
      speech:
        "Opa! O pipeline deu vermelho no primeiro deploy. Ninguém do RH viu ainda... revisa o retorno da função antes de subir de novo!",
    },
  ],
  2: [
    {
      headline: "Aviso 2/5 — O Tech Lead veio olhar",
      badge: "STRIKE 2/5",
      speech:
        "Segundo erro seguido! O pessoal de QA já começou a fazer meme no canal #geral. Foca nos testes locais que você resolve isso fácil!",
    },
    {
      headline: "Aviso 2/5 — Café esfriando",
      badge: "STRIKE 2/5",
      speech:
        "Deu ruim de novo! O servidor deu uma engasgada e a cafeteira parou por solidariedade. Usa o botão 'Pedir dica' se travar!",
    },
    {
      headline: "Aviso 2/5 — Pipeline Vermelho",
      badge: "STRIKE 2/5",
      speech:
        "Segundo rollback do dia... O pessoal de Infra perguntou se você está testando em produção de propósito. Vamos conferir os casos de teste!",
    },
  ],
  3: [
    {
      headline: "Aviso 3/5 — O Diretor abriu o Grafana",
      badge: "STRIKE 3/5",
      speech:
        "Terceiro strike! O gráfico de erro parece uma montanha-russa e o diretor perguntou 'quem fez esse deploy?'. Ainda restam 2 vidas, capricha!",
    },
    {
      headline: "Aviso 3/5 — Clima tenso na Daily",
      badge: "STRIKE 3/5",
      speech:
        "Eita... três quebras em produção no mesmo expediente! A galera já escondeu o botão de merge. Testa localmente até ficar 100% verde!",
    },
    {
      headline: "Aviso 3/5 — Alarme da Sala de Guerra",
      badge: "STRIKE 3/5",
      speech:
        "Terceira tentativa quebrada! O RH acabou de passar no corredor olhando pra sua mesa. Mas calma, você ainda tem 2 chances para virar o jogo!",
    },
  ],
  4: [
    {
      headline: "ÚLTIMA CHANCE (4/5) — RH na linha!",
      badge: "ÚLTIMA VIDA",
      speech:
        "SÓ RESTA 1 VIDA! O RH já separou a caixa de papelão pra sua caneca da firma. Testa localmente ANTES de clicar em deploy, pelo amor do Git!",
    },
    {
      headline: "ÚLTIMA CHANCE (4/5) — Crachá por um fio",
      badge: "ÚLTIMA VIDA",
      speech:
        "Quarto erro em produção! O CTO está digitando no chat... se quebrar mais uma vez é demissão na certa! Roda 'Testar Localmente' agora!",
    },
    {
      headline: "ÚLTIMA CHANCE (4/5) — Sexta-feira 17h59",
      badge: "ÚLTIMA VIDA",
      speech:
        "Você está a 1 erro de ser promovido a cliente! Última vida restante — confere cada teste local com calma antes do deploy final!",
    },
  ],
};

// Tela de Derrota / Demissão (Strike 5/5 — 0 vidas)
export const OFFICE_DEFEAT_POOL: OfficeDefeatMessage[] = [
  {
    title: "VOCÊ FOI DEMITIDO(A)!",
    subtitle: "5/5 strikes em produção — O RH chamou na salinha",
    speech:
      "Olha... derrubar produção 5 vezes no mesmo dia é um recorde histórico na DevLearn Studio. Pode colocar a caneca e o teclado mecânico na caixa de papelão — mas se você mandar bem numa revisão rápida, eu rasgo a carta de demissão!",
    hrNote: "Motivo no sistema: Deploy sem rodar testes locais (5x seguidas).",
  },
  {
    title: "PROMOVIDO(A) A CLIENTE!",
    subtitle: "5/5 strikes — Seu crachá foi desativado temporariamente",
    speech:
      "O cliente ligou, o servidor pegou fogo e até o estagiário pediu pra fazer rollback do seu código! Tivemos que suspender seu acesso ao Git — acerte 1 revisão pra recuperar sua vida e voltar pro time!",
    hrNote: "Status do acesso: git push bloqueado pelo Tech Lead.",
  },
  {
    title: "SEXTA-FEIRA ÀS 18H DEU RUIM!",
    subtitle: "5/5 strikes — Produção caiu cinco vezes",
    speech:
      "A regra número 1 da firma era não quebrar produção 5 vezes seguidas! O RH já preparou seu café de despedida. Quer reverter essa demissão? Faça 1 questão de revisão agora e prove seu valor!",
    hrNote: "Incidente #500: Sala de guerra aberta sem previsão de jantar.",
  },
  {
    title: "REUNIÃO SURPRESA COM O RH",
    subtitle: "5/5 strikes — Sem vidas restantes no expediente",
    speech:
      "Senta aqui rapidinho... a gente gosta muito da sua energia, mas o Grafana ficou todo vermelho por causa dos seus 5 deploys! Vamos te dar uma segunda chance se você acertar uma revisão de código agora.",
    hrNote: "Observação do gestor: 'Na minha máquina funcionava' não colou.",
  },
  {
    title: "FIM DO PERÍODO DE EXPERIÊNCIA!",
    subtitle: "5/5 strikes — O servidor pediu demissão primeiro",
    speech:
      "O servidor AWS mandou um e-mail pedindo férias depois desses 5 deploys quebrados! Por enquanto você está fora do expediente — revise uma lição para ganhar +1 vida e conseguir sua recontratação relâmpago!",
    hrNote: "Dica de sobrevivência: use sempre 'Testar Localmente' antes do deploy.",
  },
  {
    title: "CAIXA DE PAPELÃO NA MESA!",
    subtitle: "5/5 strikes — 0 vidas disponíveis",
    speech:
      "Chegou a temida caixa de papelão! Cinco bugs seguidos em produção zeraram suas vidas na empresa. Mas calma: aqui na DevLearn você pode ser recontratado em 30 segundos acertando uma revisão!",
    hrNote: "Recontratação imediata disponível via Revisão Prática (+1 vida).",
  },
  {
    title: "PULL REQUEST REJEITADO COM FORÇA!",
    subtitle: "5/5 strikes — Pipeline entrou em greve",
    speech:
      "O CI/CD se recusou a rodar mais uma build sua hoje! Você gastou todas as 5 vidas tentando subir código quebrado. Ganhe +1 vida na revisão prática que a gente libera seu acesso de volta!",
    hrNote: "CI/CD Log: 5 falhas consecutivas detectadas no mesmo sprint.",
  },
  {
    title: "DESLIGAMENTO POR EXCESSO DE BUGS!",
    subtitle: "5/5 strikes — Departamento de QA em choque",
    speech:
      "O pessoal de QA abriu 47 tickets só por causa desse deploy! Infelizmente suas 5 vidas acabaram e o chefe mandou desligar seu monitor. Mas acerte 1 revisão e você volta direto pra cadeira!",
    hrNote: "Aviso do RH: devolva o adaptador HDMI ou recupere +1 vida agora.",
  },
];

function pickNonRepeatingIndex(length: number, recentIndices: number[]): number {
  if (length <= 1) return 0;
  const recentSet = new Set(recentIndices.slice(-Math.min(4, length - 1)));
  const candidates: number[] = [];
  for (let i = 0; i < length; i++) {
    if (!recentSet.has(i)) candidates.push(i);
  }
  const pool = candidates.length > 0 ? candidates : Array.from({ length }, (_, i) => i);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickStrikeWarning(
  livesRemaining: number,
  maxLives: number,
  recentKeys: string[]
): { key: string; message: OfficeWarningMessage } {
  const strikesUsed = Math.max(1, Math.min(4, maxLives - livesRemaining)) as 1 | 2 | 3 | 4;
  const pool = STRIKE_POOLS[strikesUsed];
  const recentForStrike = recentKeys
    .filter((k) => k.startsWith(`${strikesUsed}:`))
    .map((k) => Number(k.split(":")[1]))
    .filter((n) => Number.isFinite(n));

  const idx = pickNonRepeatingIndex(pool.length, recentForStrike);
  return {
    key: `${strikesUsed}:${idx}`,
    message: pool[idx],
  };
}

export function pickDefeatMessage(recentIndices: number[]): {
  index: number;
  message: OfficeDefeatMessage;
} {
  const index = pickNonRepeatingIndex(OFFICE_DEFEAT_POOL.length, recentIndices);
  return {
    index,
    message: OFFICE_DEFEAT_POOL[index],
  };
}
