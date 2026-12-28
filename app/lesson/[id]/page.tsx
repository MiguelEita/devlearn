import { randomInt } from "node:crypto";
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";
import { LessonInteractive } from "@/components/LessonInteractive";

async function LessonLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      module: {
        include: {
          track: {
            include: {
              modules: {
                orderBy: { order: "asc" },
                include: {
                  lessons: {
                    orderBy: { order: "asc" },
                    select: { id: true, title: true, order: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson) {
    notFound();
  }

  // Limite de 1 trilha por vez: bloqueia lições de outra trilha enquanto houver uma ativa
  if (user.activeTrackId && user.activeTrackId !== lesson.module.track.id) {
    const activeTrack = await prisma.track.findUnique({
      where: { id: user.activeTrackId },
      select: { title: true },
    });
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-line-active bg-surface p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ember/40 bg-ember/15 text-ember">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-bold text-ink">Você já está cursando outra trilha</h1>
        <p className="text-sm text-ink-muted">
          Sua trilha ativa atual é{" "}
          <strong className="text-ink">{activeTrack?.title ?? "outra trilha"}</strong>. Para iniciar{" "}
          <strong className="text-ink">{lesson.module.track.title}</strong>, saia da trilha atual no
          Dashboard (todo o seu XP e progresso ficam salvos!).
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-xs font-semibold text-[#100F0E] hover:bg-ember-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar às Trilhas</span>
          </Link>
        </div>
      </div>
    );
  }

  // Se ainda não tinha trilha ativa, ativa automaticamente a trilha desta lição
  if (!user.activeTrackId) {
    await prisma.user.update({
      where: { id: user.id },
      data: { activeTrackId: lesson.module.track.id },
    });
  }

  const progress = user
    ? await prisma.userProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId: lesson.id,
          },
        },
      })
    : null;

  // Encontrar a próxima lição sequencial dentro da trilha
  const orderedTrackLessons = lesson.module.track.modules.flatMap((m) => m.lessons);
  const currentIdx = orderedTrackLessons.findIndex((l) => l.id === lesson.id);
  const nextLessonItem =
    currentIdx >= 0 && currentIdx + 1 < orderedTrackLessons.length
      ? orderedTrackLessons[currentIdx + 1]
      : null;

  const parsedContent = parseLessonContent(lesson.content);
  const publicContent = toPublicLessonContent(parsedContent);
  const shuffleSeed = randomInt(1, 2_000_000_000);

  return (
    <LessonInteractive
      lesson={{
        id: lesson.id,
        title: lesson.title,
        xpReward: lesson.xpReward,
        difficulty: lesson.difficulty,
        moduleTitle: lesson.module.title,
        trackTitle: lesson.module.track.title,
        alreadyCompleted: Boolean(progress?.completed),
      }}
      content={publicContent}
      initialShuffleSeed={shuffleSeed}
      initialUser={{
        xp: user?.xp ?? 0,
        streak: user?.streak ?? 0,
        lives: user?.lives ?? 5,
        maxLives: user?.maxLives ?? 5,
        nextLifeAt: user ? getNextLifeAt(user) : null,
      }}
      nextLesson={
        nextLessonItem
          ? { id: nextLessonItem.id, title: nextLessonItem.title }
          : null
      }
    />
  );
}

function LessonSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="h-72 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />
    </div>
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <LessonLoader params={params} />
    </Suspense>
  );
}
