import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { DuelsClient } from "@/components/DuelsClient";

export const metadata = {
  title: "Arena X1 — Duelos 1v1",
};

async function DuelsContent({
  searchParams,
}: {
  searchParams: Promise<{ play?: string; challenge?: string }>;
}) {
  await connection();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [params, rawDuels, rawUsers, friendships] = await Promise.all([
    searchParams,
    prisma.duel.findMany({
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
    }),
    prisma.user.findMany({
      where: { id: { not: user.id }, isBanned: false },
      orderBy: [{ weeklyXp: "desc" }, { name: "asc" }],
      take: 60,
      select: {
        id: true,
        name: true,
        username: true,
        avatarUrl: true,
        avatarColor: true,
        avatarIcon: true,
        weeklyXp: true,
      },
    }),
    prisma.friendship.findMany({
      where: { userId: user.id },
      select: { friendId: true },
    }),
  ]);

  // Ordena amigos primeiro na lista de adversários
  const friendSet = new Set(friendships.map((f) => f.friendId));
  const sortedOpponents = [...rawUsers].sort((a, b) => {
    const aFriend = friendSet.has(a.id) ? 0 : 1;
    const bFriend = friendSet.has(b.id) ? 0 : 1;
    return aFriend - bFriend;
  });

  return (
    <DuelsClient
      currentUserId={user.id}
      opponents={sortedOpponents}
      initialPlayDuelId={params.play ?? null}
      initialChallengeUserId={params.challenge ?? null}
      duels={rawDuels.map((d) => ({
        id: d.id,
        trackSlug: d.trackSlug,
        status: d.status,
        xpStake: d.xpStake,
        challenger: d.challenger,
        opponent: d.opponent,
        challengerScore: d.challengerScore,
        challengerTimeMs: d.challengerTimeMs,
        challengerDone: Boolean(d.challengerDoneAt),
        opponentScore: d.opponentScore,
        opponentTimeMs: d.opponentTimeMs,
        opponentDone: Boolean(d.opponentDoneAt),
        winnerId: d.winnerId,
        createdAt: d.createdAt.toISOString(),
      }))}
    />
  );
}

export default function DuelsPage({
  searchParams,
}: {
  searchParams: Promise<{ play?: string; challenge?: string }>;
}) {
  return (
    <div className="space-y-6">
      <section className="border-b border-line pb-5">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ember">
          Competição Direta • 1 vs 1
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Arena X1 de Código</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Desafie seus amigos em duelos de 5 questões cronometradas e conquiste +50 XP por vitória!
        </p>
      </section>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-xl border border-line bg-surface" />
            <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />
          </div>
        }
      >
        <DuelsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
