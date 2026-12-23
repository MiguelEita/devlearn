import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isAdminEmail, isUserAdmin } from "@/lib/site-config";

type AdminAction =
  | "DELETE_POST"
  | "DELETE_COMMENT"
  | "DELETE_GROUP"
  | "DELETE_TRACK"
  | "BAN_USER"
  | "UNBAN_USER"
  | "SET_ROLE"
  | "SANITIZE_PROFILE"
  | "DELETE_USER";

export async function POST(request: Request) {
  try {
    const admin = await getCurrentUser();
    if (!admin) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    if (!isUserAdmin(admin)) {
      return NextResponse.json(
        { error: "Acesso restrito a administradores." },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      action?: AdminAction;
      targetId?: unknown;
      reason?: unknown;
      role?: unknown;
    } | null;

    const action = body?.action;
    const targetId = typeof body?.targetId === "string" ? body.targetId.trim() : "";

    if (!action || !targetId) {
      return NextResponse.json(
        { error: "Informe a ação e o identificador do item." },
        { status: 400 }
      );
    }

    switch (action) {
      case "DELETE_POST": {
        await prisma.post.delete({ where: { id: targetId } });
        revalidatePath("/community");
        revalidatePath("/profile");
        revalidatePath("/admin");
        return NextResponse.json({ ok: true, message: "Publicação excluída." });
      }

      case "DELETE_COMMENT": {
        await prisma.comment.delete({ where: { id: targetId } });
        revalidatePath("/community");
        revalidatePath("/profile");
        revalidatePath("/admin");
        return NextResponse.json({ ok: true, message: "Comentário excluído." });
      }

      case "DELETE_GROUP": {
        await prisma.group.delete({ where: { id: targetId } });
        revalidatePath("/community");
        revalidatePath("/admin");
        return NextResponse.json({ ok: true, message: "Grupo excluído." });
      }

      case "DELETE_TRACK": {
        const track = await prisma.track.findUnique({
          where: { id: targetId },
          select: { id: true, isAiGenerated: true },
        });
        if (!track) {
          return NextResponse.json({ error: "Trilha não encontrada." }, { status: 404 });
        }
        if (!track.isAiGenerated) {
          return NextResponse.json(
            { error: "Trilhas oficiais não podem ser excluídas pelo painel." },
            { status: 400 }
          );
        }
        await prisma.track.delete({ where: { id: targetId } });
        revalidatePath("/");
        revalidatePath("/admin");
        return NextResponse.json({ ok: true, message: "Trilha sob demanda excluída." });
      }

      case "BAN_USER": {
        if (targetId === admin.id) {
          return NextResponse.json(
            { error: "Você não pode banir sua própria conta de administrador." },
            { status: 400 }
          );
        }
        const target = await prisma.user.findUnique({
          where: { id: targetId },
          select: { role: true, email: true },
        });
        if (!target) {
          return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
        }
        if (target.role === Role.ADMIN || isAdminEmail(target.email)) {
          return NextResponse.json(
            { error: "Não é permitido banir outro administrador." },
            { status: 403 }
          );
        }
        const reason =
          typeof body?.reason === "string" && body.reason.trim().length > 0
            ? body.reason.trim().slice(0, 240)
            : "Violação dos Termos de Uso da comunidade.";

        await prisma.user.update({
          where: { id: targetId },
          data: { isBanned: true, banReason: reason },
        });
        revalidatePath("/admin");
        revalidatePath("/leaderboard");
        revalidatePath("/community");
        return NextResponse.json({ ok: true, message: "Usuário suspenso com sucesso." });
      }

      case "UNBAN_USER": {
        await prisma.user.update({
          where: { id: targetId },
          data: { isBanned: false, banReason: null },
        });
        revalidatePath("/admin");
        revalidatePath("/leaderboard");
        return NextResponse.json({ ok: true, message: "Suspensão removida." });
      }

      case "SET_ROLE": {
        if (targetId === admin.id) {
          return NextResponse.json(
            { error: "Você não pode remover seu próprio cargo de administrador." },
            { status: 400 }
          );
        }
        const target = await prisma.user.findUnique({
          where: { id: targetId },
          select: { role: true, email: true },
        });
        if (!target) {
          return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
        }
        if (isAdminEmail(target.email)) {
          return NextResponse.json(
            { error: "Não é permitido alterar o cargo do administrador principal." },
            { status: 403 }
          );
        }
        const nextRole = body?.role === "ADMIN" ? Role.ADMIN : Role.USER;
        await prisma.user.update({
          where: { id: targetId },
          data: { role: nextRole },
        });
        revalidatePath("/admin");
        return NextResponse.json({
          ok: true,
          message: `Cargo atualizado para ${nextRole}.`,
        });
      }

      case "SANITIZE_PROFILE": {
        await prisma.user.update({
          where: { id: targetId },
          data: {
            bio: null,
            avatarUrl: null,
            linkedinUrl: null,
            instagramUrl: null,
            githubUrl: null,
            title: "Code Explorer",
          },
        });
        revalidatePath("/admin");
        revalidatePath("/leaderboard");
        revalidatePath("/community");
        return NextResponse.json({
          ok: true,
          message: "Bio, foto e links sociais do perfil foram limpos.",
        });
      }

      case "DELETE_USER": {
        if (targetId === admin.id) {
          return NextResponse.json(
            { error: "Você não pode excluir sua própria conta de administrador." },
            { status: 400 }
          );
        }
        const target = await prisma.user.findUnique({
          where: { id: targetId },
          select: { role: true, email: true },
        });
        if (!target) {
          return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
        }
        if (target.role === Role.ADMIN || isAdminEmail(target.email)) {
          return NextResponse.json(
            { error: "Não é permitido excluir a conta de outro administrador." },
            { status: 403 }
          );
        }
        await prisma.user.delete({ where: { id: targetId } });
        revalidatePath("/admin");
        revalidatePath("/leaderboard");
        revalidatePath("/community");
        revalidatePath("/profile");
        return NextResponse.json({
          ok: true,
          message: "Usuário e todo o conteúdo associado foram removidos.",
        });
      }

      default:
        return NextResponse.json({ error: "Ação administrativa inválida." }, { status: 400 });
    }
  } catch (error) {
    console.error("Erro em POST /api/admin/moderate:", error);
    return NextResponse.json(
      { error: "Não foi possível concluir a ação de moderação." },
      { status: 500 }
    );
  }
}
