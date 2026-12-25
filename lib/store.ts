"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { Lang } from "./types";
import type { Engine } from "./app";

export type Experience = "none" | "some" | "other3d";

export interface Profile {
  experience: Experience;
  track: string;
  minutesPerDay: number;
}

export interface Visit {
  kind: "lesson" | "manual" | "page";
  id: string;
  title: string;
  href: string;
}

interface State {
  profile: Profile | null;
  skippedOnboarding: boolean;
  /** learner chose "just look things up": Overview puts reference first */
  refFirst: boolean;
  completed: string[];
  quiz: Record<string, number>; // lessonId -> best correct count
  /** lộ trình đã từng học hết: giữ dấu hoàn thành khi sau này có thêm bài */
  finished: string[];
  markFinished: (track: string) => void;
  /** bảng tự chấm dự án: mã bài -> các mục đã đạt */
  rubric: Record<string, number[]>;
  toggleRubric: (id: string, i: number) => void;
  lang: Lang | null;
  /** Renderer shown across the app. App-specific field added to the Hub store. */
  engine: Engine;
  setEngine: (e: Engine) => void;
  /** Hub sidebar: icons only when true */
  navCollapsed: boolean;
  /** Recently opened lessons and manual pages, newest first */
  recent: Visit[];
  /** Shortcut spaced repetition (Leitner boxes): shortcut id -> box 0..5 and due day number */
  srs: Record<string, { box: number; due: number }>;
  reviewShortcut: (id: string, ok: boolean) => void;
  setProfile: (p: Profile) => void;
  skipOnboarding: (refFirst?: boolean) => void;
  resetProfile: () => void;
  toggleDone: (id: string) => void;
  setQuiz: (id: string, score: number) => void;
  setLang: (l: Lang) => void;
  toggleNav: () => void;
  visit: (v: Visit) => void;
  /** change one answer of the profile (creates a default profile if the learner skipped onboarding) */
  updateProfile: (patch: Partial<Profile>) => void;
  importProgress: (data: { completed?: string[]; quiz?: Record<string, number> }) => void;
  clearProgress: () => void;
}

/** days until the next review for each Leitner box */
export const SRS_DAYS = [0, 1, 3, 7, 14, 30];
export const today = () => Math.floor(Date.now() / 86400000);

export const DEFAULT_PROFILE: Profile = { experience: "none", track: "motion", minutesPerDay: 20 };

export const useStore = create<State>()(
  persist(
    (set) => ({
      profile: null,
      skippedOnboarding: false,
      refFirst: false,
      completed: [],
      quiz: {},
      finished: [],
      markFinished: (id) => set((s) => (s.finished.includes(id) ? s : { finished: [...s.finished, id] })),
      rubric: {},
      toggleRubric: (id, i) => set((s) => { const c = s.rubric[id] ?? []; return { rubric: { ...s.rubric, [id]: c.includes(i) ? c.filter((x) => x !== i) : [...c, i] } }; }),
      lang: null,
      engine: "redshift",
      setEngine: (engine) => set({ engine }),
      navCollapsed: false,
      recent: [],
      srs: {},
      reviewShortcut: (id, ok) =>
        set((s) => {
          const box = ok ? Math.min((s.srs[id]?.box ?? 0) + 1, SRS_DAYS.length - 1) : 0;
          return { srs: { ...s.srs, [id]: { box, due: today() + SRS_DAYS[box] } } };
        }),
      setProfile: (profile) => set({ profile, skippedOnboarding: false, refFirst: false }),
      skipOnboarding: (refFirst = false) => set({ skippedOnboarding: true, refFirst }),
      resetProfile: () => set({ profile: null, skippedOnboarding: false, refFirst: false }),
      toggleDone: (id) =>
        set((s) => ({
          completed: s.completed.includes(id) ? s.completed.filter((x) => x !== id) : [...s.completed, id],
        })),
      setQuiz: (id, score) => set((s) => ({ quiz: { ...s.quiz, [id]: Math.max(score, s.quiz[id] ?? 0) } })),
      setLang: (lang) => set({ lang }),
      toggleNav: () => set((s) => ({ navCollapsed: !s.navCollapsed })),
      updateProfile: (patch) => set((s) => ({ profile: { ...(s.profile ?? DEFAULT_PROFILE), ...patch }, skippedOnboarding: false, refFirst: false })),
      importProgress: ({ completed, quiz }) => set((s) => ({ completed: Array.isArray(completed) ? completed.filter((x) => typeof x === "string") : s.completed, quiz: quiz && typeof quiz === "object" ? quiz : s.quiz })),
      clearProgress: () => set({ completed: [], quiz: {}, finished: [], rubric: {}, recent: [], srs: {} }),
      visit: (v) => set((s) => ({ recent: [v, ...s.recent.filter((r) => !(r.kind === v.kind && r.id === v.id))].slice(0, 12) })),
    }),
    { name: "c4dhub-progress", version: 1 }
  )
);

/** Avoid hydration mismatches: localStorage state is only trusted after mount. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
