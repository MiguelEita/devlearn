import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Gamepad2, Terminal } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { isGoogleOAuthConfigured } from "@/lib/auth";
import {
  getTicketsForTrack,
  resolveOfficeTrackSlug,
} from "@/lib/office-tickets";
import { getDailyQuestsForUser } from "@/lib/daily-quests";
import {
  DAILY_CHALLENGE_XP,
  getDailyChallengeForDate,
  getTodayDateKey,
} from "@/lib/daily-challenges";
import {
  TracksExplorer,
  type DashboardTrackItem,
} from "@/components/TracksExplorer";
import { PixelNpcSprite, PixelPlayerDesk } from "@/components/PixelSprites";
import { AuthScreen } from "@/components/AuthScreen";
import { DailyQuestsCard } from "@/components/DailyQuestsCard";
import { DailyBugCard } from "@/components/DailyBugCard";
import { CareerBadge } from "@/components/CareerBadge";
import { DailyGoalCard } from "@/components/DailyGoalCard";
import { HomeDailyDrawer } from "@/components/HomeDailyDrawer";
import { OnboardingModal } from "@/components/OnboardingModal";
import { getTodayEarnedXp } from "@/lib/streak";
import { parseEquippedDeskItems } from "@/lib/shop-catalog";

const COLOR_HEX_MAP: Record<string, string> = {
  ember: "#E05A47",
  emerald: "#5CB88A",
  amber: "#D9A05B",
  sky: "#6C9EF8",
  violet: "#A78BFA",
  rose: "#D96B83",
  cyan: "#8FA6AD",
};

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; authError?: string }>;
}) {
  await connection();
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  if (!user) {
    const allowDemoLogin =
      process.env.NODE_ENV !== "production" || process.env.ENABLE_DEMO_LOGIN === "true";
    return (
      <AuthScreen
        initialMode={params.mode === "register" ? "register" : "login"}
        authError={params.authError ?? null}
        googleConfigured={isGoogleOAuthConfigured()}
        allowDemoLogin={allowDemoLogin}
      />
    );
  }

  const todayKey = getTodayDateKey();
  const todayBugChallenge = getDailyChallengeForDate(todayKey);

  const [
    rawTracks,
    progressList,
    ticketCompletions,
    dailyQuestsData,
    todayBugAttempt,
    todayBugTopThree,
    todayBugTotalParticipants,
    todayXp,
    pendingMistakesCount,
  ] = await Promise.all([
    prisma.track.findMany({
      orderBy: [{ isAiGenerated: "asc" }, { createdAt: "asc" }],
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                order: true,
                xpReward: true,
                difficulty: true,
              },
            },
          },
        },
      },
    }),
    prisma.userProgress.findMany({
      where: { userId: user.id, completed: true },
      select: { lessonId: true },
    }),
    prisma.ticketCompletion.findMany({
      where: { userId: user.id },
      select: { ticketCode: true },
    }),
    getDailyQuestsForUser(prisma, user.id),
    prisma.dailyChallengeAttempt.findUnique({
      where: { userId_dateKey: { userId: user.id, dateKey: todayKey } },
      select: { correct: true },
    }),
    prisma.dailyChallengeAttempt.findMany({
      where: { dateKey: todayKey, correct: true, user: { isBanned: false } },
      orderBy: [{ timeMs: "asc" }, { createdAt: "asc" }],
      take: 3,
      select: {
        timeMs: true,
        xpEarned: true,
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            avatarUrl: true,
            avatarColor: true,
            avatarIcon: true,
          },
        },
      },
    }),
    prisma.dailyChallengeAttempt.count({
      where: { dateKey: todayKey },
    }),
    getTodayEarnedXp(prisma, user.id),
    prisma.userMistake.count({
      where: { userId: user.id, resolved: false },
    }),
  ]);

  const completedLessonIds = new Set(progressList.map((p) => p.lessonId));
  const activeTrackRow = user.activeTrackId
    ? rawTracks.find((t) => t.id === user.activeTrackId) ?? null
    : null;
  const activeOfficeTickets = activeTrackRow
    ? getTicketsForTrack(resolveOfficeTrackSlug(activeTrackRow))
    : [];
  const completedTicketSet = new Set(ticketCompletions.map((c) => c.ticketCode));
  const completedInActiveOffice = activeOfficeTickets.filter((t) =>
    completedTicketSet.has(t.code)
  ).length;
  const openTicketsCount = activeTrackRow
    ? Math.max(0, activeOfficeTickets.length - completedInActiveOffice)
    : 6;
  const shirtHex = COLOR_HEX_MAP[user.avatarColor] ?? "#5CB88A";
  const deskItems = parseEquippedDeskItems(user.equippedDeskItems);
  const officialOnboardingTracks = rawTracks
    .filter((t) => !t.isAiGenerated)
    .map((t) => ({ id: t.id, title: t.title, slug: t.slug }));

  const tracks: DashboardTrackItem[] = rawTracks.map((track) => ({
    id: track.id,
    title: track.title,
    description: track.description,
    slug: track.slug,
    isAiGenerated: track.isAiGenerated,
    modules: track.modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      description: mod.description,
      order: mod.order,
      lessons: mod.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.order,
        xpReward: lesson.xpReward,
        difficulty: lesson.difficulty,
        completed: completedLessonIds.has(lesson.id),
      })),
    })),
  }));

  const userLevel = Math.floor(user.xp / 100) + 1;
  const activeTrackData = user.activeTrackId
    ? tracks.find((t) => t.id === user.activeTrackId) ?? null
    : null;
  const nextActiveLesson = activeTrackData
    ? activeTrackData.modules.flatMap((m) => m.lessons).find((l) => !l.completed) ?? null
    : null;
  const completedQuestsCount = dailyQuestsData.quests.filter((q) => q.completed).length;

  return (
    <div className="space-y-6">
      {/* Hero Limpo & Focado: Próxima Lição + Escritório 2D */}
      <section className="overflow-hidden rounded-xl border border-line-active bg-[#141312]">
        <div className="grid grid-cols-1 items-center gap-5 p-5 lg:grid-cols-12 sm:p-6">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <CareerBadge completedTickets={ticketCompletions.length} />
              <span className="rounded-md border border-line-active bg-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                Nível {userLevel}
              </span>
              <span className="rounded-md border border-ochre/35 bg-ochre/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ochre">
                {openTicketsCount} {openTicketsCount === 1 ? "chamado no escritório" : "chamados no escritório"}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {nextActiveLesson
                ? `Continue de onde parou, ${(user.name || user.username).split(" ")[0]}.`
                : "Aprenda na prática e resolva chamados no Escritório 2D."}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              {nextActiveLesson ? (
                <>
                  Próxima lição de{" "}
                  <strong className="text-ink">{activeTrackData?.title}</strong>:{" "}
                  <span className="text-ember">{nextActiveLesson.title}</span>.
                </>
              ) : (
                <>
                  Estude sua trilha com 5 atividades práticas por lição e aplique tudo nos
                  chamados reais da <strong className="text-ink">DevLearn Studio</strong>.
                </>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {nextActiveLesson ? (
                <Link
                  href={`/lesson/${nextActiveLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover"
                >
                  <span>Continuar Lição</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href="#trilhas"
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover"
                >
                  <span>Escolher Trilha</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}
              <Link
                href="/office"
                className="inline-flex items-center gap-2 rounded-lg border border-line-active bg-surface px-4 py-2.5 text-sm font-medium text-ink transition hover:border-ember/60 hover:text-ember"
              >
                <Gamepad2 className="h-4 w-4 text-ember" />
                <span>Abrir Escritório 2D</span>
              </Link>
            </div>
          </div>

          {/* Mini-cena 2D pixel art personalizada na Home */}
          <Link
            href="/office"
            className="group relative flex h-40 items-end justify-between overflow-hidden rounded-xl border border-line bg-[#100F0E] px-6 pb-3 transition hover:border-ember/60 lg:col-span-5"
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 border-t border-line"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />

            <div className="absolute left-4 top-3 z-10 max-w-[225px] rounded-lg border border-line-active bg-surface px-3 py-2 font-mono text-[11px] leading-snug text-ink shadow-lg">
              <span className="font-bold text-ember">Carla (PM):</span> &ldquo;Chegou chamado novo
              na sua mesa! Bora pro código?&rdquo;
            </div>

            <div className="relative z-10 animate-pixel-bob">
              <PixelNpcSprite npcId="carla" stepFrame={1} facing="right" size={56} />
            </div>
            <div className="relative z-10">
              <PixelPlayerDesk shirtColor={shirtHex} size={92} deskItems={deskItems} />
            </div>
          </Link>
        </div>
      </section>

      {/* Painel do Dia recolhível (evita poluição visual e mantém Meta, Missões e Bug do Dia a 1 clique!) */}
      <HomeDailyDrawer
        todayXp={todayXp}
        dailyGoal={user.dailyXpGoal}
        coins={user.coins}
        completedQuests={completedQuestsCount}
        totalQuests={dailyQuestsData.quests.length}
        bugSolved={Boolean(todayBugAttempt)}
      >
        <DailyGoalCard
          todayXp={todayXp}
          initialGoal={user.dailyXpGoal}
          coins={user.coins}
          streakFreezes={user.streakFreezes}
          pendingMistakesCount={pendingMistakesCount}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DailyQuestsCard initialQuests={dailyQuestsData.quests} />
          </div>
          <div className="lg:col-span-5">
            <DailyBugCard
              initialSummary={{
                dateKey: todayKey,
                title: todayBugChallenge.title,
                category: todayBugChallenge.category,
                difficulty: todayBugChallenge.difficulty,
                xpReward: DAILY_CHALLENGE_XP,
                alreadySolved: Boolean(todayBugAttempt),
                wasCorrect: Boolean(todayBugAttempt?.correct),
                totalParticipants: todayBugTotalParticipants,
                topThree: todayBugTopThree.map((r, idx) => ({
                  rank: idx + 1,
                  userId: r.user.id,
                  username: r.user.username,
                  name: r.user.name,
                  avatarUrl: r.user.avatarUrl,
                  avatarColor: r.user.avatarColor,
                  avatarIcon: r.user.avatarIcon,
                  timeMs: r.timeMs,
                  xpEarned: r.xpEarned,
                })),
              }}
            />
          </div>
        </div>
      </HomeDailyDrawer>

      {/* Explorador de Trilhas (Focado na Trilha Ativa com Módulos Recolhíveis + Menu 3 Barrinhas) */}
      <div id="trilhas" className="scroll-mt-24">
      {tracks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-active bg-surface p-10 text-center">
          <Terminal className="mx-auto mb-3 h-7 w-7 text-ember" />
          <h2 className="text-base font-semibold text-ink">Nenhuma trilha cadastrada ainda</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Execute{" "}
            <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-xs text-ink">
              npm run db:seed
            </code>{" "}
            ou crie uma nova trilha acima.
          </p>
        </div>
      ) : (
        <TracksExplorer tracks={tracks} activeTrackId={user.activeTrackId ?? null} />
      )}
      </div>

      <OnboardingModal
        shouldOpen={!user.onboardingDone && user.xp === 0}
        tracks={officialOnboardingTracks}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-52 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-line bg-surface"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
    </div>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; authError?: string }>;
}) {
  return (
    <div className="space-y-7">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
