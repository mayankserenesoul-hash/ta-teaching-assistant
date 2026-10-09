import type { Difficulty } from "./schema";

export type QuizVariantId = "quiz" | "practice" | "boss";

export interface QuizVariant {
  label: string;
  icon: string;
  intro: string;
  /** Number of hearts, or null for no hearts (nothing to lose). */
  hearts: number | null;
  count: number;
  /** If set, the student cannot choose the level. */
  lockedLevel?: Difficulty;
  xpMultiplier: number;
}

export const QUIZ_VARIANTS: Record<QuizVariantId, QuizVariant> = {
  quiz: {
    label: "Quiz",
    icon: "📝",
    intro: "5 questions made by AI for this topic. A wrong answer costs one heart.",
    hearts: 3,
    count: 5,
    xpMultiplier: 1,
  },
  practice: {
    label: "Practice",
    icon: "🎯",
    intro: "5 relaxed questions with no hearts to lose. Each round adapts to how you did.",
    hearts: null,
    count: 5,
    xpMultiplier: 1,
  },
  boss: {
    label: "Boss Battle",
    icon: "👾",
    intro: "8 hard questions and only 2 hearts. Win big: double XP!",
    hearts: 2,
    count: 8,
    lockedLevel: "hard",
    xpMultiplier: 2,
  },
};

export function isQuizVariant(value: string): value is QuizVariantId {
  return Object.hasOwn(QUIZ_VARIANTS, value);
}
