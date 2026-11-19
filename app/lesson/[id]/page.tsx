import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getNextLifeAt } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";
import { LessonInteractive } from "@/components/LessonInteractive";

async function LessonLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [lesson, user] = await Promise.all([
    prisma.lesson.findUnique({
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
    }),
    getCurrentUser(),
  ]);

  if (!lesson) {
    notFound();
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
