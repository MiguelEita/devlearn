import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      postId?: unknown;
      content?: unknown;
    } | null;

    const postId = typeof body?.postId === "string" ? body.postId.trim() : "";
    const content = typeof body?.content === "string" ? body.content.trim() : "";

    if (!postId || content.length < 2 || content.length > 1000) {
      return NextResponse.json(
        { error: "Informe um comentário válido (entre 2 e 1000 caracteres)." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const postExists = await prisma.post.findUnique({ where: { id: postId } });
    if (!postExists) {
      return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId,
        content,
        authorId: user.id,
      },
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
    });

    revalidatePath("/community");

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/community/comments:", error);
    return NextResponse.json({ error: "Erro ao publicar comentário." }, { status: 500 });
  }
}
