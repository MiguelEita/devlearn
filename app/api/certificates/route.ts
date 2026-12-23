import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getBrazilDateParts } from "@/lib/streak";

function generateCertificateCode(): string {
  const { year } = getBrazilDateParts(new Date());
  const suffix = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `DL-${year}-${suffix}`;
}

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const [certificates, tracks, completedProgress] = await Promise.all([
      prisma.certificate.findMany({
        where: { userId: user.id, track: { isAiGenerated: false } },
        orderBy: { issuedAt: "desc" },
        select: {
          id: true,
          code: true,
          trackId: true,
          trackTitle: true,
          issuedAt: true,
        },
      }),
      prisma.track.findMany({
        where: { isAiGenerated: false },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          slug: true,
          modules: {
            select: {
              lessons: { select: { id: true } },
            },
          },
        },
      }),
      prisma.userProgress.findMany({
        where: { userId: user.id, completed: true },
        select: { lessonId: true },
      }),
    ]);

    const completedSet = new Set(completedProgress.map((p) => p.lessonId));
    const certByTrackId = new Map(certificates.map((c) => [c.trackId, c]));

    const trackEligibility = tracks.map((t) => {
      const allLessonIds = t.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const totalLessons = allLessonIds.length;
      const completedLessons = allLessonIds.filter((id) => completedSet.has(id)).length;
      const cert = certByTrackId.get(t.id) ?? null;
      return {
        trackId: t.id,
        trackTitle: t.title,
        slug: t.slug,
        totalLessons,
        completedLessons,
        eligible: totalLessons > 0 && completedLessons >= totalLessons,
        certificateCode: cert?.code ?? null,
        issuedAt: cert?.issuedAt.toISOString() ?? null,
      };
    });

    return NextResponse.json({
      certificates: certificates.map((c) => ({
        ...c,
        issuedAt: c.issuedAt.toISOString(),
      })),
      trackEligibility,
    });
  } catch (error) {
    console.error("Erro em GET /api/certificates:", error);
    return NextResponse.json(
      { error: "Erro ao consultar certificados." },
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
      trackId?: unknown;
    } | null;

    const trackId = typeof body?.trackId === "string" ? body.trackId.trim() : "";
    if (!trackId || trackId.length > 80) {
      return NextResponse.json(
        { error: "Informe o ID da trilha para emitir o certificado." },
        { status: 400 }
      );
    }

    const track = await prisma.track.findUnique({
      where: { id: trackId },
      select: {
        id: true,
        title: true,
        isAiGenerated: true,
        modules: {
          select: {
            lessons: { select: { id: true } },
          },
        },
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Trilha não encontrada." }, { status: 404 });
    }

    // Certificados oficiais verificáveis são exclusivos das trilhas oficiais da plataforma
    if (track.isAiGenerated) {
      return NextResponse.json(
        { error: "Certificados verificados são emitidos apenas para trilhas oficiais do DevLearn." },
        { status: 403 }
      );
    }

    const lessonIds = track.modules.flatMap((m) => m.lessons.map((l) => l.id));
    if (lessonIds.length === 0) {
      return NextResponse.json(
        { error: "Esta trilha ainda não possui lições para certificação." },
        { status: 400 }
      );
    }

    // Verificação estrita server-side: 100% das lições concluídas
    const completedCount = await prisma.userProgress.count({
      where: {
        userId: user.id,
        completed: true,
        lessonId: { in: lessonIds },
      },
    });

    if (completedCount < lessonIds.length) {
      return NextResponse.json(
        {
          error: `Conclua todas as ${lessonIds.length} lições desta trilha para emitir o certificado (${completedCount}/${lessonIds.length} concluídas).`,
        },
        { status: 403 }
      );
    }

    const existing = await prisma.certificate.findUnique({
      where: { userId_trackId: { userId: user.id, trackId: track.id } },
    });

    if (existing) {
      return NextResponse.json({
        certificate: {
          id: existing.id,
          code: existing.code,
          trackId: existing.trackId,
          trackTitle: existing.trackTitle,
          issuedAt: existing.issuedAt.toISOString(),
        },
      });
    }

    try {
      const created = await prisma.certificate.create({
        data: {
          code: generateCertificateCode(),
          userId: user.id,
          trackId: track.id,
          trackTitle: track.title,
        },
      });

      revalidatePath("/");
      revalidatePath("/profile");
      revalidatePath(`/u/${user.username}`);

      return NextResponse.json(
        {
          certificate: {
            id: created.id,
            code: created.code,
            trackId: created.trackId,
            trackTitle: created.trackTitle,
            issuedAt: created.issuedAt.toISOString(),
          },
        },
        { status: 201 }
      );
    } catch (createErr) {
      // Trata race condition P2002 em cliques simultâneos retornando o certificado já criado
      if (
        createErr instanceof Prisma.PrismaClientKnownRequestError &&
        createErr.code === "P2002"
      ) {
        const raced = await prisma.certificate.findUnique({
          where: { userId_trackId: { userId: user.id, trackId: track.id } },
        });
        if (raced) {
          return NextResponse.json({
            certificate: {
              id: raced.id,
              code: raced.code,
              trackId: raced.trackId,
              trackTitle: raced.trackTitle,
              issuedAt: raced.issuedAt.toISOString(),
            },
          });
        }
      }
      throw createErr;
    }
  } catch (error) {
    console.error("Erro em POST /api/certificates:", error);
    return NextResponse.json(
      { error: "Erro ao emitir certificado." },
      { status: 500 }
    );
  }
}
