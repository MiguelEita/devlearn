import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Difficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serializeLessonContent, type LessonContentPayload } from "@/lib/lesson-content";

interface GeneratedLessonInput {
  title?: unknown;
  order?: unknown;
  xpReward?: unknown;
  difficulty?: unknown;
  theory?: {
    summary?: unknown;
    sections?: Array<{
      heading?: unknown;
      body?: unknown;
      code?: {
        language?: unknown;
        snippet?: unknown;
      };
    }>;
    keyTakeaways?: unknown;
  };
  challenge?: {
    type?: unknown;
    prompt?: unknown;
    codeTemplate?: unknown;
    language?: unknown;
    options?: unknown;
    correctIndex?: unknown;
    explanation?: unknown;
  };
}

interface GeneratedModuleInput {
  title?: unknown;
  description?: unknown;
  order?: unknown;
  lessons?: GeneratedLessonInput[];
}

interface GeneratedTrackInput {
  title?: unknown;
  description?: unknown;
  modules?: GeneratedModuleInput[];
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function normalizeDifficulty(value: unknown): Difficulty {
  if (typeof value === "string") {
    const upper = value.toUpperCase().trim();
    if (upper === "HARD") return Difficulty.HARD;
    if (upper === "MEDIUM") return Difficulty.MEDIUM;
  }
  return Difficulty.EASY;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      topic?: unknown;
      level?: unknown;
      sourceMaterial?: unknown;
      fileName?: unknown;
    } | null;

    const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
    const level = typeof body?.level === "string" ? body.level.trim() : "Iniciante";
    const sourceMaterial =
      typeof body?.sourceMaterial === "string"
        ? body.sourceMaterial.trim().slice(0, 12000)
        : "";
    const fileName =
      typeof body?.fileName === "string" ? body.fileName.trim().slice(0, 120) : "";

    if (topic.length < 3 || topic.length > 120) {
      return NextResponse.json(
        { error: "Informe um tema com entre 3 e 120 caracteres." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Chave OPENROUTER_API_KEY não configurada no arquivo .env. Adicione sua chave do OpenRouter e reinicie o servidor para gerar trilhas com IA.",
        },
        { status: 503 }
      );
    }

    const model = process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini";

    const systemPrompt = `Você é um arquiteto pedagógico da plataforma gamificada DevLearn.
Gere uma trilha de estudos completa em Português do Brasil (pt-BR) sobre o tema solicitado.
Responda EXCLUSIVAMENTE com um objeto JSON válido (sem markdown extra), seguindo exatamente este formato:
{
  "title": "Título curto e atrativo da trilha",
  "description": "Descrição clara em 1 a 2 frases do que o dev vai dominar",
  "modules": [
    {
      "title": "Módulo 1: Nome do Módulo",
      "description": "Resumo curto do módulo",
      "order": 1,
      "lessons": [
        {
          "title": "Título da Lição",
          "order": 1,
          "xpReward": 20,
          "difficulty": "EASY",
          "theory": {
            "summary": "Resumo objetivo do conceito",
            "sections": [
              {
                "heading": "Subtítulo explicativo",
                "body": "Explicação didática e prática",
                "code": {
                  "language": "javascript",
                  "snippet": "código de exemplo conciso e funcional"
                }
              }
            ],
            "keyTakeaways": ["Ponto-chave 1", "Ponto-chave 2"]
          },
          "challenge": {
            "type": "multiple-choice",
            "prompt": "Pergunta prática ou análise de código",
            "codeTemplate": "opcional: trecho de código para analisar",
            "language": "javascript",
            "options": ["Opção A", "Opção B", "Opção C", "Opção D"],
            "correctIndex": 0,
            "explanation": "Explicação clara de por que a opção correta está certa"
          }
        }
      ]
    }
  ]
}
Regras obrigatórias:
- Gere entre 2 e 3 módulos ordenados (1, 2, 3), cada um com 2 a 3 lições.
- "difficulty" deve ser estritamente "EASY", "MEDIUM" ou "HARD".
- "xpReward" deve ser um inteiro entre 15 e 50 coerente com a dificuldade.
- Cada desafio deve ter exatamente 4 alternativas e "correctIndex" entre 0 e 3.
- Use a linguagem de programação adequada ao tema em "language".`;

    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "DevLearn Platform",
      },
      body: JSON.stringify({
        model,
        temperature: 0.65,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: sourceMaterial
              ? `Crie uma trilha extremamente didática (com analogias do dia a dia, passo a passo e teste de mesa, no estilo do professor Gustavo Guanabara) sobre "${topic}" (nível "${level}") baseada fielmente no material de estudo enviado${fileName ? ` (${fileName})` : ""}:\n\n---\n${sourceMaterial}\n---`
              : `Crie uma trilha prática, gamificada e super didática (com analogias reais, passo a passo e teste de mesa, no estilo do professor Gustavo Guanabara) sobre "${topic}" voltada para o nível "${level}".`,
          },
        ],
      }),
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text().catch(() => "");
      console.error("Erro OpenRouter:", openRouterResponse.status, errorText);
      return NextResponse.json(
        {
          error: `A API do OpenRouter retornou erro (${openRouterResponse.status}). Verifique sua OPENROUTER_API_KEY e créditos disponíveis.`,
        },
        { status: 502 }
      );
    }

    const completion = (await openRouterResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = completion.choices?.[0]?.message?.content;

    if (!rawContent) {
      return NextResponse.json(
        { error: "O modelo de IA retornou uma resposta vazia. Tente novamente." },
        { status: 502 }
      );
    }

    let parsed: GeneratedTrackInput;
    try {
      parsed = JSON.parse(extractJsonObject(rawContent)) as GeneratedTrackInput;
    } catch (parseErr) {
      console.error("Falha ao fazer parse do JSON da IA:", parseErr, rawContent);
      return NextResponse.json(
        { error: "A resposta da IA não veio em JSON válido. Tente gerar novamente." },
        { status: 502 }
      );
    }

    const trackTitle =
      typeof parsed.title === "string" && parsed.title.trim().length > 0
        ? parsed.title.trim()
        : topic;
    const trackDescription =
      typeof parsed.description === "string" && parsed.description.trim().length > 0
        ? parsed.description.trim()
        : `Trilha personalizada gerada por IA sobre ${topic}.`;

    const rawModules = Array.isArray(parsed.modules) ? parsed.modules : [];
    if (rawModules.length === 0) {
      return NextResponse.json(
        { error: "A IA não retornou módulos válidos para a trilha." },
        { status: 502 }
      );
    }

    const normalizedModules = rawModules
      .slice(0, 4)
      .map((mod, modIdx) => {
        const rawLessons = Array.isArray(mod.lessons) ? mod.lessons : [];
        const lessons = rawLessons.slice(0, 4).map((lesson, lessonIdx) => {
          const difficulty = normalizeDifficulty(lesson.difficulty);
          const defaultXp =
            difficulty === Difficulty.HARD ? 40 : difficulty === Difficulty.MEDIUM ? 25 : 15;
          const xpReward =
            typeof lesson.xpReward === "number" &&
            Number.isFinite(lesson.xpReward) &&
            lesson.xpReward >= 10 &&
            lesson.xpReward <= 100
              ? Math.round(lesson.xpReward)
              : defaultXp;

          const sections = Array.isArray(lesson.theory?.sections)
            ? lesson.theory.sections.map((sec) => ({
                heading:
                  typeof sec.heading === "string" && sec.heading.trim()
                    ? sec.heading.trim()
                    : "Conceito Essencial",
                body:
                  typeof sec.body === "string" && sec.body.trim()
                    ? sec.body.trim()
                    : "Revise os fundamentos deste tópico.",
                code:
                  sec.code && typeof sec.code.snippet === "string" && sec.code.snippet.trim()
                    ? {
                        language:
                          typeof sec.code.language === "string" && sec.code.language.trim()
                            ? sec.code.language.trim().toLowerCase()
                            : "javascript",
                        snippet: sec.code.snippet.trim(),
                      }
                    : undefined,
              }))
            : [];

          const rawOptions = Array.isArray(lesson.challenge?.options)
            ? lesson.challenge.options
                .filter((opt): opt is string => typeof opt === "string" && opt.trim().length > 0)
                .map((opt) => opt.trim())
            : [];

          const options =
            rawOptions.length >= 2
              ? rawOptions.slice(0, 4)
              : [
                  "Aplicar o conceito principal desta lição de forma idiomática",
                  "Ignorar boas práticas de estrutura e legibilidade",
                  "Evitar validar tipos ou entradas no código",
                  "Nenhuma das alternativas anteriores",
                ];

          const rawCorrect =
            typeof lesson.challenge?.correctIndex === "number"
              ? Math.trunc(lesson.challenge.correctIndex)
              : 0;
          const correctIndex =
            rawCorrect >= 0 && rawCorrect < options.length ? rawCorrect : 0;

          const payload: LessonContentPayload = {
            version: 1,
            theory: {
              summary:
                typeof lesson.theory?.summary === "string" && lesson.theory.summary.trim()
                  ? lesson.theory.summary.trim()
                  : `Domine os conceitos centrais de ${
                      typeof lesson.title === "string" ? lesson.title : topic
                    }.`,
              sections:
                sections.length > 0
                  ? sections
                  : [
                      {
                        heading: "Visão Geral",
                        body: `Nesta lição exploramos na prática como aplicar ${topic}.`,
                      },
                    ],
              keyTakeaways: Array.isArray(lesson.theory?.keyTakeaways)
                ? lesson.theory.keyTakeaways.filter(
                    (item): item is string => typeof item === "string" && item.trim().length > 0
                  )
                : undefined,
            },
            challenge: {
              type: lesson.challenge?.type === "code-fill" ? "code-fill" : "multiple-choice",
              prompt:
                typeof lesson.challenge?.prompt === "string" && lesson.challenge.prompt.trim()
                  ? lesson.challenge.prompt.trim()
                  : "Qual alternativa melhor aplica o conceito aprendido nesta lição?",
              codeTemplate:
                typeof lesson.challenge?.codeTemplate === "string" &&
                lesson.challenge.codeTemplate.trim().length > 0
                  ? lesson.challenge.codeTemplate.trim()
                  : undefined,
              language:
                typeof lesson.challenge?.language === "string" &&
                lesson.challenge.language.trim().length > 0
                  ? lesson.challenge.language.trim().toLowerCase()
                  : undefined,
              options,
              correctIndex,
              explanation:
                typeof lesson.challenge?.explanation === "string" &&
                lesson.challenge.explanation.trim().length > 0
                  ? lesson.challenge.explanation.trim()
                  : "Excelente! Você aplicou corretamente o conceito central desta lição.",
            },
          };

          return {
            title:
              typeof lesson.title === "string" && lesson.title.trim()
                ? lesson.title.trim()
                : `Lição ${lessonIdx + 1}`,
            order: lessonIdx + 1,
            xpReward,
            difficulty,
            content: serializeLessonContent(payload),
          };
        });

        return {
          title:
            typeof mod.title === "string" && mod.title.trim()
              ? mod.title.trim()
              : `Módulo ${modIdx + 1}`,
          description:
            typeof mod.description === "string" && mod.description.trim()
              ? mod.description.trim()
              : null,
          order: modIdx + 1,
          lessons,
        };
      })
      .filter((mod) => mod.lessons.length > 0);

    if (normalizedModules.length === 0) {
      return NextResponse.json(
        { error: "A IA não gerou lições válidas para esta trilha. Tente outro tema." },
        { status: 502 }
      );
    }

    const baseSlug = slugify(trackTitle) || "trilha-ia";
    const existingSlug = await prisma.track.findUnique({ where: { slug: baseSlug } });
    const uniqueSlug = existingSlug
      ? `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`
      : baseSlug;

    const createdTrack = await prisma.track.create({
      data: {
        title: trackTitle,
        description: trackDescription,
        slug: uniqueSlug,
        isAiGenerated: true,
        modules: {
          create: normalizedModules.map((mod) => ({
            title: mod.title,
            description: mod.description,
            order: mod.order,
            lessons: {
              create: mod.lessons,
            },
          })),
        },
      },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: { orderBy: { order: "asc" } },
          },
        },
      },
    });

    revalidatePath("/");

    return NextResponse.json({ track: createdTrack }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/tracks/generate:", error);
    return NextResponse.json(
      { error: "Erro inesperado ao gerar trilha com IA." },
      { status: 500 }
    );
  }
}
