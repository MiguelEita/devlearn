import { connection, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            xp: true,
            streak: true,
          },
        },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Erro em GET /api/community/posts:", error);
    return NextResponse.json({ error: "Erro ao buscar posts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Faça login para publicar." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      content?: unknown;
      codeSnippet?: unknown;
      language?: unknown;
    } | null;

    const content = typeof body?.content === "string" ? body.content.trim() : "";
    const codeSnippet =
      typeof body?.codeSnippet === "string" && body.codeSnippet.trim().length > 0
        ? body.codeSnippet.replace(/\r\n/g, "\n").trimEnd().slice(0, 10_000)
        : null;
    const language =
      codeSnippet && typeof body?.language === "string" && body.language.trim().length > 0
        ? body.language.trim().toLowerCase().slice(0, 30)
        : codeSnippet
          ? "javascript"
          : null;

    if (content.length < 3 || content.length > 2000) {
      return NextResponse.json(
        { error: "O post precisa ter entre 3 e 2000 caracteres." },
        { status: 400 }
      );
    }

    const post = await prisma.post.create({
      data: {
        content,
        codeSnippet,
        language,
        authorId: user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            xp: true,
            streak: true,
          },
        },
        comments: true,
      },
    });

    revalidatePath("/community");
    revalidatePath("/profile");

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/community/posts:", error);
    return NextResponse.json({ error: "Erro ao criar post." }, { status: 500 });
  }
}
