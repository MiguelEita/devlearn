import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { TrackSuggestionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

const ALLOWED_CATEGORIES = new Set([
  "Frontend",
  "Backend",
  "Dados & IA",
  "Mobile",
  "DevOps & Cloud",
  "Fundamentos",
  "Games",
  "Outro",
]);

const VALID_STATUSES = new Set<TrackSuggestionStatus>([
  "PENDING",
  "PLANNED",
  "APPROVED",
  "REJECTED",
]);

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    const suggestions = await prisma.trackSuggestion.findMany({
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            avatarColor: true,
            avatarIcon: true,
            equippedFrame: true,
          },
        },
        votes: {
          select: { userId: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const formatted = suggestions
      .map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        category: s.category,
        status: s.status,
        createdAt: s.createdAt.toISOString(),
        author: s.author,
        votesCount: s.votes.length,
        votedByMe: user ? s.votes.some((v) => v.userId === user.id) : false,
        canDelete: user ? user.role === "ADMIN" || user.id === s.authorId : false,
      }))
      .sort((a, b) => b.votesCount - a.votesCount || b.createdAt.localeCompare(a.createdAt));

    return NextResponse.json({ suggestions: formatted });
  } catch (error) {
    console.error("Erro em GET /api/suggestions:", error);
    return NextResponse.json(
      { error: "Erro ao carregar sugestões de trilhas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      title?: unknown;
      description?: unknown;
      category?: unknown;
    } | null;

    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const rawCategory = typeof body?.category === "string" ? body.category.trim() : "Outro";
    const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "Outro";

    if (title.length < 3 || title.length > 80) {
      return NextResponse.json(
        { error: "O nome da trilha deve ter entre 3 e 80 caracteres." },
        { status: 400 }
      );
    }
    if (description.length < 10 || description.length > 400) {
      return NextResponse.json(
        { error: "A descrição deve ter entre 10 e 400 caracteres." },
        { status: 400 }
      );
    }

    // Anti-spam: no máximo 3 sugestões por usuário nas últimas 24h (exceto ADMIN)
    if (user.role !== "ADMIN") {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentCount = await prisma.trackSuggestion.count({
        where: { authorId: user.id, createdAt: { gte: since } },
      });
      if (recentCount >= 3) {
        return NextResponse.json(
          { error: "Você atingiu o limite de 3 sugestões por dia. Tente novamente amanhã!" },
          { status: 429 }
        );
      }
    }

    const created = await prisma.trackSuggestion.create({
      data: {
        title,
        description,
        category,
        authorId: user.id,
        votes: {
          create: { userId: user.id },
        },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            avatarColor: true,
            avatarIcon: true,
            equippedFrame: true,
          },
        },
        votes: { select: { userId: true } },
      },
    });

    revalidatePath("/suggestions");

    return NextResponse.json(
      {
        suggestion: {
          id: created.id,
          title: created.title,
          description: created.description,
          category: created.category,
          status: created.status,
          createdAt: created.createdAt.toISOString(),
          author: created.author,
          votesCount: created.votes.length,
          votedByMe: true,
          canDelete: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro em POST /api/suggestions:", error);
    return NextResponse.json({ error: "Erro ao enviar sugestão." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      action?: unknown;
      suggestionId?: unknown;
      status?: unknown;
    } | null;

    const action = typeof body?.action === "string" ? body.action.trim() : "";
    const suggestionId = typeof body?.suggestionId === "string" ? body.suggestionId.trim() : "";

    if (!suggestionId) {
      return NextResponse.json({ error: "Sugestão inválida." }, { status: 400 });
    }

    const exists = await prisma.trackSuggestion.findUnique({
      where: { id: suggestionId },
      select: { id: true },
    });
    if (!exists) {
      return NextResponse.json({ error: "Sugestão não encontrada." }, { status: 404 });
    }

    if (action === "TOGGLE_VOTE") {
      const existingVote = await prisma.trackSuggestionVote.findUnique({
        where: { suggestionId_userId: { suggestionId, userId: user.id } },
        select: { id: true },
      });

      let votedByMe: boolean;
      if (existingVote) {
        await prisma.trackSuggestionVote.delete({ where: { id: existingVote.id } });
        votedByMe = false;
      } else {
        await prisma.trackSuggestionVote.createMany({
          data: [{ suggestionId, userId: user.id }],
          skipDuplicates: true,
        });
        votedByMe = true;
      }

      const votesCount = await prisma.trackSuggestionVote.count({
        where: { suggestionId },
      });

      revalidatePath("/suggestions");
      return NextResponse.json({ suggestionId, votedByMe, votesCount });
    }

    if (action === "SET_STATUS") {
      if (user.role !== "ADMIN") {
        return NextResponse.json({ error: "Apenas administradores podem alterar o status." }, { status: 403 });
      }
      const status = body?.status as TrackSuggestionStatus;
      if (!VALID_STATUSES.has(status)) {
        return NextResponse.json({ error: "Status inválido." }, { status: 400 });
      }

      await prisma.trackSuggestion.update({
        where: { id: suggestionId },
        data: { status },
      });

      revalidatePath("/suggestions");
      return NextResponse.json({ suggestionId, status });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (error) {
    console.error("Erro em PATCH /api/suggestions:", error);
    return NextResponse.json({ error: "Erro ao atualizar sugestão." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim() ?? "";
    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }

    const suggestion = await prisma.trackSuggestion.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!suggestion) {
      return NextResponse.json({ error: "Sugestão não encontrada." }, { status: 404 });
    }

    if (user.role !== "ADMIN" && suggestion.authorId !== user.id) {
      return NextResponse.json({ error: "Sem permissão para excluir." }, { status: 403 });
    }

    await prisma.trackSuggestion.delete({ where: { id } });
    revalidatePath("/suggestions");
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("Erro em DELETE /api/suggestions:", error);
    return NextResponse.json({ error: "Erro ao excluir sugestão." }, { status: 500 });
  }
}
