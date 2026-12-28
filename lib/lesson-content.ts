export interface LessonCodeExample {
  language: string;
  snippet: string;
}

export interface LessonTheorySection {
  heading: string;
  body: string;
  code?: LessonCodeExample;
}

export interface LessonTheory {
  summary: string;
  sections: LessonTheorySection[];
  keyTakeaways?: string[];
}

export interface LessonChallenge {
  type: "multiple-choice" | "code-fill";
  prompt: string;
  codeTemplate?: string;
  language?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonCodeInputActivity {
  id?: string;
  type: "code-input";
  prompt: string;
  language?: string;
  starterCode?: string;
  placeholder?: string;
  hint?: string;
  /** Respostas equivalentes aceitas após normalização flexível */
  acceptedAnswers: string[];
  /** Opcional: todas as regex (case-insensitive conforme idioma) devem casar para aceitar variações livres */
  requiredPatterns?: string[];
  /** Se true, ignora maiúsculas/minúsculas na validação */
  caseInsensitive?: boolean;
  /** Exemplo de solução exibido após o aluno acertar */
  sampleSolution?: string;
  explanation: string;
}

export interface LessonChoiceActivity extends LessonChallenge {
  id?: string;
}

export type LessonActivity = LessonChoiceActivity | LessonCodeInputActivity;

export interface LessonContentPayload {
  version: 1;
  theory: LessonTheory;
  challenge: LessonChallenge;
  /** Sequência completa de atividades da lição (quando ausente, usa [challenge]) */
  activities?: LessonActivity[];
}

export interface PublicLessonChallenge {
  type: "multiple-choice" | "code-fill";
  prompt: string;
  codeTemplate?: string;
  language?: string;
  options: string[];
}

export interface PublicLessonChoiceActivity {
  id: string;
  type: "multiple-choice" | "code-fill";
  prompt: string;
  codeTemplate?: string;
  language?: string;
  options: string[];
}

export interface PublicLessonCodeInputActivity {
  id: string;
  type: "code-input";
  prompt: string;
  language?: string;
  starterCode?: string;
  placeholder?: string;
  hint?: string;
}

export type PublicLessonActivity =
  | PublicLessonChoiceActivity
  | PublicLessonCodeInputActivity;

export interface PublicLessonContent {
  version: 1;
  theory: LessonTheory;
  challenge: PublicLessonChallenge;
  activities: PublicLessonActivity[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseActivity(raw: unknown, idx: number): LessonActivity | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === "string" && raw.id.trim().length > 0 ? raw.id.trim() : `act-${idx + 1}`;
  const language = typeof raw.language === "string" ? raw.language : "javascript";
  const explanation =
    typeof raw.explanation === "string" && raw.explanation.trim().length > 0
      ? raw.explanation
      : "Ótimo trabalho! Revise os conceitos acima para fixar ainda melhor.";

  if (raw.type === "code-input") {
    const prompt = typeof raw.prompt === "string" ? raw.prompt.trim() : "";
    const acceptedAnswers = Array.isArray(raw.acceptedAnswers)
      ? raw.acceptedAnswers.filter((a): a is string => typeof a === "string" && a.trim().length > 0)
      : [];
    const requiredPatterns = Array.isArray(raw.requiredPatterns)
      ? raw.requiredPatterns.filter((p): p is string => typeof p === "string" && p.trim().length > 0)
      : undefined;

    if (!prompt || (acceptedAnswers.length === 0 && (!requiredPatterns || requiredPatterns.length === 0))) {
      return null;
    }

    return {
      id,
      type: "code-input",
      prompt,
      language,
      starterCode: typeof raw.starterCode === "string" ? raw.starterCode : undefined,
      placeholder: typeof raw.placeholder === "string" ? raw.placeholder : undefined,
      hint: typeof raw.hint === "string" ? raw.hint : undefined,
      acceptedAnswers,
      requiredPatterns: requiredPatterns && requiredPatterns.length > 0 ? requiredPatterns : undefined,
      caseInsensitive: typeof raw.caseInsensitive === "boolean" ? raw.caseInsensitive : undefined,
      sampleSolution: typeof raw.sampleSolution === "string" ? raw.sampleSolution : acceptedAnswers[0],
      explanation,
    };
  }

  const options = Array.isArray(raw.options)
    ? raw.options.filter((opt): opt is string => typeof opt === "string" && opt.trim().length > 0)
    : [];
  if (options.length < 2) return null;

  const rawCorrectIndex =
    typeof raw.correctIndex === "number" ? Math.trunc(raw.correctIndex) : 0;
  const safeCorrectIndex =
    rawCorrectIndex >= 0 && rawCorrectIndex < options.length ? rawCorrectIndex : 0;

  return {
    id,
    type: raw.type === "code-fill" ? "code-fill" : "multiple-choice",
    prompt:
      typeof raw.prompt === "string" && raw.prompt.trim().length > 0
        ? raw.prompt
        : "Selecione a alternativa correta com base na lição:",
    codeTemplate:
      typeof raw.codeTemplate === "string" && raw.codeTemplate.trim().length > 0
        ? raw.codeTemplate
        : undefined,
    language,
    options,
    correctIndex: safeCorrectIndex,
    explanation,
  };
}

export function getLessonActivities(payload: LessonContentPayload): LessonActivity[] {
  if (Array.isArray(payload.activities) && payload.activities.length > 0) {
    return payload.activities;
  }
  return [{ ...payload.challenge, id: "act-1" }];
}

function normalizeCodeForComparison(input: string, caseInsensitive: boolean): string {
  let s = input
    .replace(/\r\n/g, "\n")
    .trim()
    // Remove comentários de linha simples para evitar reprovar quem comentou a solução
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/^\s*#(?![0-9a-fA-F]{3,6}\b).*$/gm, "")
    .replace(/^\s*--.*$/gm, "")
    .trim();

  // Normaliza aspas duplas para simples (em expressões comuns)
  s = s.replace(/"/g, "'");
  // Colapsa espaços e quebras de linha
  s = s.replace(/\s+/g, " ");
  // Remove espaços redundantes ao redor de operadores/pontuação
  s = s.replace(/\s*([=+\-*/<>!:,;(){}\[\]])\s*/g, "$1");
  // Remove ponto e vírgula final opcional
  s = s.replace(/;+$/g, "");

  if (caseInsensitive) {
    s = s.toLowerCase();
  }
  return s.trim();
}

export function evaluateCodeInputAnswer(
  userCode: string,
  activity: LessonCodeInputActivity
): boolean {
  const trimmed = userCode.trim();
  if (trimmed.length === 0 || trimmed.length > 4000) return false;

  const lang = (activity.language ?? "").toLowerCase();
  const caseInsensitive =
    activity.caseInsensitive ??
    (lang === "sql" || lang === "html" || lang === "css" || lang === "pseudocode");

  const normalizedUser = normalizeCodeForComparison(trimmed, caseInsensitive);
  if (!normalizedUser) return false;

  // 1) Verifica equivalência normalizada contra acceptedAnswers
  for (const accepted of activity.acceptedAnswers) {
    if (normalizeCodeForComparison(accepted, caseInsensitive) === normalizedUser) {
      return true;
    }
  }

  // 2) Verifica requiredPatterns (permite soluções equivalentes com nomes/espaços variados)
  if (activity.requiredPatterns && activity.requiredPatterns.length > 0) {
    const compactText = trimmed
      .replace(/\r\n/g, "\n")
      .replace(/\s+/g, " ")
      .trim();
    const flags = caseInsensitive ? "i" : "";
    const allMatch = activity.requiredPatterns.every((pattern) => {
      try {
        return new RegExp(pattern, flags).test(compactText);
      } catch {
        return false;
      }
    });
    if (allMatch) return true;
  }

  return false;
}

export function parseLessonContent(rawContent: string): LessonContentPayload {
  try {
    const parsed: unknown = JSON.parse(rawContent);
    if (isRecord(parsed) && isRecord(parsed.theory) && isRecord(parsed.challenge)) {
      const theoryRaw = parsed.theory;
      const challengeRaw = parsed.challenge;

      const sections: LessonTheorySection[] = Array.isArray(theoryRaw.sections)
        ? theoryRaw.sections
            .filter(isRecord)
            .map((sec) => ({
              heading: typeof sec.heading === "string" ? sec.heading : "Conceito",
              body: typeof sec.body === "string" ? sec.body : "",
              code:
                isRecord(sec.code) && typeof sec.code.snippet === "string" && sec.code.snippet.trim().length > 0
                  ? {
                      language: typeof sec.code.language === "string" ? sec.code.language : "javascript",
                      snippet: sec.code.snippet,
                    }
                  : undefined,
            }))
        : [];

      const options = Array.isArray(challengeRaw.options)
        ? challengeRaw.options.filter((opt): opt is string => typeof opt === "string" && opt.trim().length > 0)
        : [];

      if (options.length >= 2) {
        const rawCorrectIndex =
          typeof challengeRaw.correctIndex === "number" ? Math.trunc(challengeRaw.correctIndex) : 0;
        const safeCorrectIndex =
          rawCorrectIndex >= 0 && rawCorrectIndex < options.length ? rawCorrectIndex : 0;

        const parsedActivities = Array.isArray(parsed.activities)
          ? parsed.activities
              .map((act, idx) => parseActivity(act, idx))
              .filter((act): act is LessonActivity => act !== null)
          : undefined;

        return {
          version: 1,
          theory: {
            summary: typeof theoryRaw.summary === "string" ? theoryRaw.summary : "",
            sections:
              sections.length > 0
                ? sections
                : [{ heading: "Conteúdo", body: typeof theoryRaw.summary === "string" ? theoryRaw.summary : "" }],
            keyTakeaways: Array.isArray(theoryRaw.keyTakeaways)
              ? theoryRaw.keyTakeaways.filter((k): k is string => typeof k === "string")
              : undefined,
          },
          challenge: {
            type: challengeRaw.type === "code-fill" ? "code-fill" : "multiple-choice",
            prompt:
              typeof challengeRaw.prompt === "string"
                ? challengeRaw.prompt
                : "Selecione a alternativa correta com base na lição:",
            codeTemplate:
              typeof challengeRaw.codeTemplate === "string" && challengeRaw.codeTemplate.trim().length > 0
                ? challengeRaw.codeTemplate
                : undefined,
            language: typeof challengeRaw.language === "string" ? challengeRaw.language : "javascript",
            options,
            correctIndex: safeCorrectIndex,
            explanation:
              typeof challengeRaw.explanation === "string"
                ? challengeRaw.explanation
                : "Ótimo trabalho! Revise os conceitos acima para fixar ainda melhor.",
          },
          activities:
            parsedActivities && parsedActivities.length > 0 ? parsedActivities : undefined,
        };
      }
    }
  } catch {
    // Fallback to plain text/markdown payload below
  }

  return {
    version: 1,
    theory: {
      summary: "Leia atentamente o conteúdo desta lição e responda ao desafio prático abaixo.",
      sections: [
        {
          heading: "Teoria",
          body: rawContent,
        },
      ],
    },
    challenge: {
      type: "multiple-choice",
      prompt: "Você revisou os conceitos desta lição e está pronto para avançar?",
      options: [
        "Sim, entendi os conceitos apresentados e estou pronto!",
        "Ainda não li o conteúdo.",
      ],
      correctIndex: 0,
      explanation: "Lição concluída com sucesso!",
    },
  };
}

export function getNeutralCodePlaceholder(language?: string): string {
  switch ((language ?? "").toLowerCase()) {
    case "python":
      return "Digite seu código Python aqui...";
    case "javascript":
    case "js":
      return "Digite seu código JavaScript aqui...";
    case "html":
      return "Digite o código HTML aqui...";
    case "css":
      return "Digite a declaração ou regra CSS aqui...";
    case "sql":
      return "Digite sua consulta SQL aqui...";
    case "bash":
    case "git":
      return "Digite o comando Git aqui...";
    default:
      return "Digite sua resposta em código aqui...";
  }
}

/**
 * Embaralha os índices [0..count-1] de forma determinística a partir de uma seed.
 * Usado com seed aleatória por carregamento e por tentativa para evitar letras fixas (ex.: sempre B)
 * sem causar erro de hidratação entre servidor e cliente.
 */
export function getShuffledOptionOrder(count: number, seed: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  if (count <= 1) return order;
  let state = (Math.abs(Math.trunc(seed)) + 1) >>> 0;
  for (let i = order.length - 1; i > 0; i--) {
    // LCG rápido e determinístico
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function toPublicLessonContent(payload: LessonContentPayload): PublicLessonContent {
  const fullActivities = getLessonActivities(payload);
  const publicActivities: PublicLessonActivity[] = fullActivities.map((act, idx) => {
    const id = act.id ?? `act-${idx + 1}`;
    if (act.type === "code-input") {
      return {
        id,
        type: "code-input",
        prompt: act.prompt,
        language: act.language,
        starterCode: act.starterCode,
        // Nunca envia resposta literal no placeholder do textarea!
        placeholder: getNeutralCodePlaceholder(act.language),
        hint: act.hint,
      };
    }
    return {
      id,
      type: act.type,
      prompt: act.prompt,
      codeTemplate: act.codeTemplate,
      language: act.language,
      options: act.options,
    };
  });

  return {
    version: payload.version,
    theory: payload.theory,
    challenge: {
      type: payload.challenge.type,
      prompt: payload.challenge.prompt,
      codeTemplate: payload.challenge.codeTemplate,
      language: payload.challenge.language,
      options: payload.challenge.options,
    },
    activities: publicActivities,
  };
}

export function serializeLessonContent(payload: LessonContentPayload): string {
  return JSON.stringify(payload);
}
