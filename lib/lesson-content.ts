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

export interface LessonContentPayload {
  version: 1;
  theory: LessonTheory;
  challenge: LessonChallenge;
}

export interface PublicLessonChallenge {
  type: "multiple-choice" | "code-fill";
  prompt: string;
  codeTemplate?: string;
  language?: string;
  options: string[];
}

export interface PublicLessonContent {
  version: 1;
  theory: LessonTheory;
  challenge: PublicLessonChallenge;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

export function toPublicLessonContent(payload: LessonContentPayload): PublicLessonContent {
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
  };
}

export function serializeLessonContent(payload: LessonContentPayload): string {
  return JSON.stringify(payload);
}
