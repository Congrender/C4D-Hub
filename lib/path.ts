import type { LessonMeta, Track } from "./types";
import type { Profile } from "./store";

/** Bài chính của một lộ trình, đúng thứ tự khai trong content/tracks.json. */
export const trackIds = (track: Track): string[] => track.stages.flatMap((s) => s.l);

/** Bài trên lộ trình đang chọn. Chưa chọn lộ trình thì là cả kho, theo thứ tự module. */
export function trackLessons<T extends { id: string }>(lessons: T[], track: Track | undefined): T[] {
  if (!track) return lessons;
  const by = new Map(lessons.map((l) => [l.id, l]));
  return trackIds(track).flatMap((id) => by.get(id) ?? []);
}

export const hours = (minutes: number) => (minutes / 60).toLocaleString("vi-VN", { maximumFractionDigits: 1 });

/** Lessons a learner with prior experience can skim. */
export const skippable = (profile: Profile | null): Set<string> => new Set(!profile || profile.experience === "none" ? [] : ["L1.1"]);

/** Bài nên học tiếp: chỉ tính bài đã viết xong. */
export function nextLesson(lessons: LessonMeta[], completed: string[], profile: Profile | null): LessonMeta | undefined {
  const skip = skippable(profile), open = lessons.filter((l) => l.hasContent && !completed.includes(l.id));
  return open.find((l) => !skip.has(l.id)) ?? open[0];
}
