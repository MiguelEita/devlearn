import type { LessonActivity, LessonContentPayload } from "./lesson-content";
import { LESSON_ACTIVITIES_PART1 } from "./lesson-activities-part1";
import { LESSON_ACTIVITIES_PART2 } from "./lesson-activities-part2";

export const OFFICIAL_EXTRA_ACTIVITIES_BY_TITLE: Record<string, LessonActivity[]> = {
  ...LESSON_ACTIVITIES_PART1,
  ...LESSON_ACTIVITIES_PART2,
};

/**
 * Combina o desafio principal da lição (Atividade #1) com as 4 atividades
 * adicionais do catálogo (totalizando 5 atividades por lição, incluindo
 * 2 questões abertas de escrita de código).
 */
export function buildEnrichedLessonPayload(
  lessonTitle: string,
  payload: LessonContentPayload
): LessonContentPayload {
  const extras = OFFICIAL_EXTRA_ACTIVITIES_BY_TITLE[lessonTitle];
  if (!extras || extras.length === 0) {
    return payload;
  }

  const firstActivity: LessonActivity = {
    ...payload.challenge,
    id: "act-1",
  };

  return {
    ...payload,
    activities: [firstActivity, ...extras],
  };
}
