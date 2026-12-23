import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { resolveOfficeTrackSlug } from "@/lib/office-tickets";
import { parseEquippedDeskItems } from "@/lib/shop-catalog";
import { OfficeModeClient } from "@/components/OfficeModeClient";
import { TrackPickerCard } from "@/components/TrackPickerCard";

const COLOR_HEX_MAP: Record<string, string> = {
  ember: "#E05A47",
  emerald: "#5CB88A",
  amber: "#D9A05B",
  sky: "#6C9EF8",
  violet: "#A78BFA",
  rose: "#D96B83",
  cyan: "#8FA6AD",
};

async function OfficeContent() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [activeTrack, completions] = await Promise.all([
    user.activeTrackId
      ? prisma.track.findUnique({
          where: { id: user.activeTrackId },
          select: { id: true, title: true, slug: true },
        })
      : Promise.resolve(null),
    prisma.ticketCompletion.findMany({
      where: { userId: user.id },
      select: { ticketCode: true },
    }),
  ]);

  if (!activeTrack) {
    const tracks = await prisma.track.findMany({
      orderBy: [{ isAiGenerated: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        description: true,
        slug: true,
        modules: {
          select: { _count: { select: { lessons: true } } },
        },
      },
    });

    return (
      <TrackPickerCard
        tracks={tracks.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          slug: t.slug,
          lessonsCount: t.modules.reduce((acc, m) => acc + m._count.lessons, 0),
        }))}
      />
    );
  }

  const officeSlug = resolveOfficeTrackSlug(activeTrack);

  return (
    <OfficeModeClient
      key={activeTrack.id}
      activeTrack={{
        id: activeTrack.id,
        title: activeTrack.title,
        slug: activeTrack.slug,
        officeSlug,
      }}
      initialUser={{
        name: user.name || user.username,
        xp: user.xp,
        weeklyXp: user.weeklyXp,
        streak: user.streak,
        lives: user.lives,
        maxLives: user.maxLives,
        avatarColorHex: COLOR_HEX_MAP[user.avatarColor] ?? "#5CB88A",
        deskItems: parseEquippedDeskItems(user.equippedDeskItems),
      }}
      initialCompletedCodes={completions.map((c) => c.ticketCode)}
    />
  );
}

function OfficeSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
    </div>
  );
}

export default function OfficePage() {
  return (
    <div className="space-y-6">
      <section className="border-b border-line pb-5">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ember">
          Modo Empresa • Simulador de Chamados
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">
          Escritório DevLearn Studio
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Os chamados da sua mesa acompanham a trilha que você está cursando — troque de trilha no
          Dashboard para mudar o escritório e desbloquear novos desafios.
        </p>
      </section>

      <Suspense fallback={<OfficeSkeleton />}>
        <OfficeContent />
      </Suspense>
    </div>
  );
}
