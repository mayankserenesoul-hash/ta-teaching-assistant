import { BADGES, parseProgress, type Progress } from "./model";

// Pure helper functions (no database calls) so they are easy to test.

export const MAX_XP_BY_MODE: Record<string, number> = {
  quiz: 70,
  practice: 70,
  boss: 140,
  exam: 50,
  games: 40,
};
export const DEFAULT_MAX_XP = 100;
export const DAILY_XP_CAP = 2000;
export const IMPORT_LIMITS = { xp: 3000, activities: 200, streak: 365 };

export function maxXpFor(mode: string): number {
  return Object.hasOwn(MAX_XP_BY_MODE, mode) ? MAX_XP_BY_MODE[mode] : DEFAULT_MAX_XP;
}

/** Turns one database row into a Progress object. Anything odd becomes 0 or empty. */
export function rowToProgress(row: Record<string, unknown> | undefined): Progress {
  if (!row) return parseProgress(null);
  return parseProgress({
    xp: row.xp,
    gems: row.gems,
    quizzesDone: row.activities,
    streak: { current: row.streak_current, best: row.streak_best, lastDay: row.last_day ?? "" },
    badges: row.badges,
    today: { date: row.today_date ?? "", xp: row.today_xp, activities: row.today_activities },
  });
}

/** Is this "YYYY-MM-DD" day within one day of the server's day? (Covers every time zone.) */
export function dayIsPlausible(day: string, serverNow: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const given = Date.parse(`${day}T00:00:00Z`);
  if (Number.isNaN(given)) return false;
  const todayUtc = Date.parse(`${serverNow.toISOString().slice(0, 10)}T00:00:00Z`);
  return Math.abs(given - todayUtc) <= 24 * 60 * 60 * 1000;
}

/** Makes a guest's saved progress safe to copy into a new account. */
export function sanitizeImport(progress: Progress): Progress {
  const base: Progress = {
    ...progress,
    xp: Math.min(progress.xp, IMPORT_LIMITS.xp),
    quizzesDone: Math.min(progress.quizzesDone, IMPORT_LIMITS.activities),
    streak: {
      current: Math.min(progress.streak.current, IMPORT_LIMITS.streak),
      best: Math.min(progress.streak.best, IMPORT_LIMITS.streak),
      lastDay: progress.streak.lastDay,
    },
    today: { date: "", xp: 0, activities: 0 },
  };
  base.gems = Math.min(base.gems, Math.floor(base.xp / 10));
  base.badges = BADGES.filter((b) => b.earned(base)).map((b) => b.id);
  return base;
}
