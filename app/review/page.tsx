import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { parseLessonContent, toPublicLessonContent } from "@/lib/lesson-content";
import {
  MistakesReviewClient,
  type MistakeReviewItem,
} from "@/components/MistakesReviewClient";

async function ReviewContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const rows = await prisma.userMistake.findMany({
    where: { userId: user.id, resolved: false },
    orderBy: [{ wrongCount: "desc" }, { lastWrongAt: "desc" }],
    take: 30,
    include: {
      lesson: {
        include: {
          module: {
            include: { track: { select: { title: true } } },
          },
        },
      },
    },
  });

  const initialMistakes: MistakeReviewItem[] = rows.map((row) => {
    const pub = toPublicLessonContent(parseLessonContent(row.lesson.content));
    return {
      id: row.id,
      lessonId: row.lessonId,
      lessonTitle: row.lesson.title,
      trackTitle: row.lesson.module.track.title,
      wrongCount: row.wrongCount,
      summary: pub.theory.summary,
      challenge: pub.challenge,
    };
  });

  return <MistakesReviewClient initialMistakes={initialMistakes} />;
}

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
          <div className="h-80 animate-pulse rounded-xl border border-line bg-surface" />
        </div>
      }
    >
      <ReviewContent />
    </Suspense>
  );
}
