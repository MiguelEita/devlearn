import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { createNotification } from "@/lib/notifications";

const ALLOWED_TRACK_SLUGS = new Set([
  "all",
  "logica-de-programacao",
  "python-do-zero",
  "fundamentos-de-javascript",
  "html-e-css-na-pratica",
  "git-e-github-essencial",
  "sql-e-banco-de-dados",
]);

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const duels = await prisma.duel.findMany({
      where: {
        OR: [{ challengerId: user.id }, { opponentId: user.id }],
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        challenger: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            avatarColor: true,
            avatarIcon: true,
          },
        },
        opponent: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            avatarColor: true,
            avatarIcon: true,
          },
        },
      },
    });

    return NextResponse.json({ duels });
  } catch (error) {
    console.error("Erro em GET /api/duels:", error);
    return NextResponse.json({ error: "Erro ao buscar duelos X1." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Faça login para desafiar um amigo." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      opponentId?: unknown;
      trackSlug?: unknown;
    } | null;

    const opponentId = typeof body?.opponentId === "string" ? body.opponentId.trim() : "";
    const rawTrackSlug = typeof body?.trackSlug === "string" ? body.trackSlug.trim() : "all";
    const trackSlug = ALLOWED_TRACK_SLUGS.has(rawTrackSlug) ? rawTrackSlug : "all";

    if (!opponentId) {
      return NextResponse.json({ error: "Escolha um dev para desafiar no X1." }, { status: 400 });
    }
    if (opponentId === user.id) {
      return NextResponse.json(
        { error: "Você não pode desafiar a si mesmo no X1." },
        { status: 400 }
      );
    }

    const opponent = await prisma.user.findUnique({
      where: { id: opponentId },
      select: { id: true, isBanned: true, username: true },
    });
    if (!opponent || opponent.isBanned) {
      return NextResponse.json({ error: "Oponente não encontrado." }, { status: 404 });
    }

    // Anti-spam: no máximo 1 duelo pendente/ativo simultâneo entre o mesmo par de devs
    const existingActiveBetweenPair = await prisma.duel.findFirst({
      where: {
        status: { in: ["PENDING", "ACTIVE"] },
        OR: [
          { challengerId: user.id, opponentId: opponent.id },
          { challengerId: opponent.id, opponentId: user.id },
        ],
      },
      select: { id: true },
    });
    if (existingActiveBetweenPair) {
      return NextResponse.json(
        { error: "Já existe um duelo X1 em andamento entre vocês dois! Finalize-o primeiro." },
        { status: 409 }
      );
    }

    // Anti-spam: no máximo 5 convites pendentes enviados por usuário
    const pendingSentCount = await prisma.duel.count({
      where: { challengerId: user.id, status: "PENDING" },
    });
    if (pendingSentCount >= 5) {
      return NextResponse.json(
        {
          error:
            "Você já possui 5 convites X1 pendentes aguardando resposta. Aguarde antes de enviar mais.",
        },
        { status: 429 }
      );
    }

    // Seleciona 5 lições da trilha escolhida (ou de todas as trilhas oficiais)
    const candidateLessons = await prisma.lesson.findMany({
      where:
        trackSlug === "all"
          ? { module: { track: { isAiGenerated: false } } }
          : { module: { track: { slug: trackSlug } } },
      select: { id: true },
    });

    if (candidateLessons.length < 3) {
      return NextResponse.json(
        { error: "Não há questões suficientes cadastradas para este tema." },
        { status: 400 }
      );
    }

    const pickedIds = shuffleArray(candidateLessons.map((l) => l.id)).slice(0, 5);

    const duel = await prisma.duel.create({
      data: {
        challengerId: user.id,
        opponentId: opponent.id,
        trackSlug,
        questionIds: JSON.stringify(pickedIds),
        status: "PENDING",
        xpStake: 50,
      },
      select: {
        id: true,
        trackSlug: true,
        status: true,
        xpStake: true,
      },
    });

    await createNotification({
      userId: opponent.id,
      actorId: user.id,
      type: "DUEL_INVITE",
      title: `@${user.username} desafiou você para um X1!`,
      body: `Valendo +50 XP na Arena X1 (5 questões cronometradas). Aceite e mostre quem manda!`,
      href: "/duels",
    });

    revalidatePath("/duels");

    return NextResponse.json({ duel }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/duels:", error);
    return NextResponse.json({ error: "Erro ao criar desafio X1." }, { status: 500 });
  }
}
