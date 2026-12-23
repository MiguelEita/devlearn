import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isUserAdmin } from "@/lib/site-config";
import { createNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Faça login para comentar." }, { status: 401 });
    }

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

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, groupId: true, authorId: true },
    });
    if (!post) {
      return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
    }

    if (post.groupId && !isUserAdmin(user)) {
      const membership = await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: user.id, groupId: post.groupId } },
        select: { id: true },
      });
      if (!membership) {
        return NextResponse.json(
          { error: "Apenas membros deste grupo podem comentar aqui." },
          { status: 403 }
        );
      }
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
          },
        },
      },
    });

    if (post.authorId !== user.id) {
      await createNotification({
        userId: post.authorId,
        actorId: user.id,
        type: "COMMENT",
        title: `@${user.username} comentou no seu post`,
        body: content.slice(0, 140),
        href: post.groupId ? `/community/groups/${post.groupId}` : "/community",
      });
    }

    revalidatePath("/community");
    if (post.groupId) {
      revalidatePath(`/community/groups/${post.groupId}`);
    }

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("Erro em POST /api/community/comments:", error);
    return NextResponse.json({ error: "Erro ao publicar comentário." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as { commentId?: unknown } | null;
    const commentId = typeof body?.commentId === "string" ? body.commentId.trim() : "";
    if (!commentId) {
      return NextResponse.json({ error: "Informe o commentId." }, { status: 400 });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, authorId: true, post: { select: { groupId: true } } },
    });
    if (!comment) {
      return NextResponse.json({ error: "Comentário não encontrado." }, { status: 404 });
    }

    if (comment.authorId !== user.id && !isUserAdmin(user)) {
      return NextResponse.json(
        { error: "Você só pode excluir seus próprios comentários." },
        { status: 403 }
      );
    }

    await prisma.comment.delete({ where: { id: comment.id } });
    revalidatePath("/community");
    if (comment.post.groupId) {
      revalidatePath(`/community/groups/${comment.post.groupId}`);
    }
    revalidatePath("/profile");
    revalidatePath("/admin");

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Erro em DELETE /api/community/comments:", error);
    return NextResponse.json({ error: "Erro ao excluir comentário." }, { status: 500 });
  }
}
