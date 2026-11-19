import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            xp: true,
            streak: true,
            role: true,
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
                role: true,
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
    const body = (await request.json().catch(() => null)) as {
      content?: unknown;
      codeSnippet?: unknown;
      language?: unknown;
    } | null;

    const content = typeof body?.content === "string" ? body.content.trim() : "";
    const codeSnippet =
      typeof body?.codeSnippet === "string" && body.codeSnippet.trim().length > 0
        ? body.codeSnippet.replace(/\r\n/g, "\n").trimEnd()
        : null;
    const language =
      codeSnippet && typeof body?.language === "string" && body.language.trim().length > 0
        ? body.language.trim().toLowerCase()
        : codeSnippet
          ? "javascript"
          : null;

    if (content.length < 3 || content.length > 2000) {
      return NextResponse.json(
        { error: "O post precisa ter entre 3 e 2000 caracteres." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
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
            role: true,
          },
        },
        comments: true,
      },
    });

    revalidatePath("/community");

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/community/posts:", error);
    return NextResponse.json({ error: "Erro ao criar post." }, { status: 500 });
  }
}
