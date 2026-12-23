import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isUserAdmin } from "@/lib/site-config";
import { createNotification } from "@/lib/notifications";

async function canAccessGroup(userId: string, isAdmin: boolean, groupId: string | null) {
  if (!groupId || isAdmin) return true;
  const member = await prisma.groupMember.findUnique({
    where: { userId_groupId: { userId, groupId } },
    select: { id: true },
  });
  return Boolean(member);
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      action?: unknown;
      postId?: unknown;
      commentId?: unknown;
    } | null;

    const action = typeof body?.action === "string" ? body.action.trim() : "";
    const admin = isUserAdmin(user);

    if (action === "LIKE_POST") {
      const postId = typeof body?.postId === "string" ? body.postId.trim() : "";
      if (!postId) {
        return NextResponse.json({ error: "Informe o postId." }, { status: 400 });
      }
      const post = await prisma.post.findUnique({
        where: { id: postId },
        select: { id: true, groupId: true },
      });
      if (!post) {
        return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
      }
      if (!(await canAccessGroup(user.id, admin, post.groupId))) {
        return NextResponse.json({ error: "Acesso restrito aos membros do grupo." }, { status: 403 });
      }

      const existing = await prisma.postLike.findUnique({
        where: { postId_userId: { postId: post.id, userId: user.id } },
        select: { id: true },
      });

      let liked = false;
      if (existing) {
        await prisma.postLike.delete({ where: { id: existing.id } });
        liked = false;
      } else {
        await prisma.postLike.createMany({
          data: [{ postId: post.id, userId: user.id }],
          skipDuplicates: true,
        });
        liked = true;
      }

      const count = await prisma.postLike.count({ where: { postId: post.id } });
      revalidatePath("/community");
      if (post.groupId) revalidatePath(`/community/groups/${post.groupId}`);
      return NextResponse.json({ liked, count });
    }

    if (action === "LIKE_COMMENT") {
      const commentId = typeof body?.commentId === "string" ? body.commentId.trim() : "";
      if (!commentId) {
        return NextResponse.json({ error: "Informe o commentId." }, { status: 400 });
      }
      const comment = await prisma.comment.findUnique({
        where: { id: commentId },
        select: { id: true, post: { select: { groupId: true } } },
      });
      if (!comment) {
        return NextResponse.json({ error: "Comentário não encontrado." }, { status: 404 });
      }
      if (!(await canAccessGroup(user.id, admin, comment.post.groupId))) {
        return NextResponse.json({ error: "Acesso restrito aos membros do grupo." }, { status: 403 });
      }

      const existing = await prisma.commentLike.findUnique({
        where: { commentId_userId: { commentId: comment.id, userId: user.id } },
        select: { id: true },
      });

      let liked = false;
      if (existing) {
        await prisma.commentLike.delete({ where: { id: existing.id } });
        liked = false;
      } else {
        await prisma.commentLike.createMany({
          data: [{ commentId: comment.id, userId: user.id }],
          skipDuplicates: true,
        });
        liked = true;
      }

      const count = await prisma.commentLike.count({ where: { commentId: comment.id } });
      revalidatePath("/community");
      if (comment.post.groupId) {
        revalidatePath(`/community/groups/${comment.post.groupId}`);
      }
      return NextResponse.json({ liked, count });
    }

    if (action === "MARK_SOLUTION") {
      const commentId = typeof body?.commentId === "string" ? body.commentId.trim() : "";
      if (!commentId) {
        return NextResponse.json({ error: "Informe o commentId." }, { status: 400 });
      }

      const comment = await prisma.comment.findUnique({
        where: { id: commentId },
        select: {
          id: true,
          authorId: true,
          isSolution: true,
          postId: true,
          post: { select: { authorId: true, groupId: true } },
        },
      });
      if (!comment) {
        return NextResponse.json({ error: "Comentário não encontrado." }, { status: 404 });
      }

      // Apenas o autor do post (ou admin) pode marcar a melhor resposta
      if (comment.post.authorId !== user.id && !admin) {
        return NextResponse.json(
          { error: "Apenas o autor do post pode marcar a solução." },
          { status: 403 }
        );
      }

      const nextSolutionState = !comment.isSolution;
      const hadAnySolutionBefore = await prisma.comment.count({
        where: { postId: comment.postId, isSolution: true },
      });

      await prisma.$transaction(async (tx) => {
        await tx.comment.updateMany({
          where: { postId: comment.postId, isSolution: true },
          data: { isSolution: false },
        });
        if (nextSolutionState) {
          await tx.comment.update({
            where: { id: comment.id },
            data: { isSolution: true },
          });
          // Premia quem ajudou (se for outro dev e se o post ainda não tinha solução marcada)
          if (hadAnySolutionBefore === 0 && comment.authorId !== user.id) {
            await tx.user.update({
              where: { id: comment.authorId },
              data: {
                xp: { increment: 15 },
                weeklyXp: { increment: 15 },
                coins: { increment: 15 },
              },
            });
          }
        }
      });

      if (nextSolutionState && comment.authorId !== user.id) {
        await createNotification({
          userId: comment.authorId,
          actorId: user.id,
          type: "COMMENT",
          title: `Sua resposta foi marcada como Solução!`,
          body: `@${user.username} marcou seu comentário como a melhor resposta (+15 XP e +15 DevCoins).`,
          href: comment.post.groupId
            ? `/community/groups/${comment.post.groupId}`
            : "/community",
        });
      }

      revalidatePath("/community");
      if (comment.post.groupId) {
        revalidatePath(`/community/groups/${comment.post.groupId}`);
      }
      revalidatePath("/leaderboard");

      return NextResponse.json({
        commentId: comment.id,
        postId: comment.postId,
        isSolution: nextSolutionState,
      });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (error) {
    console.error("Erro em POST /api/community/reactions:", error);
    return NextResponse.json({ error: "Erro ao processar reação." }, { status: 500 });
  }
}
