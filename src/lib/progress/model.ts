// All the game rules live here as plain functions, so they are easy to test and change.

export interface Progress {
  xp: number;
  gems: number;
  quizzesDone: number; // finished activities (quizzes, exams, games, ...)
  streak: { current: number; best: number; lastDay: string };
  badges: string[];
  today: { date: string; xp: number; activities: number };
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  gems: 0,
  quizzesDone: 0,
  streak: { current: 0, best: 0, lastDay: "" },
  badges: [],
  today: { date: "", xp: 0, activities: 0 },
};

// ---------- Levels ----------

/** Total XP needed to reach a level. Level 1 = 0, level 2 = 100, level 3 = 300, level 4 = 600 ... */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * level;
}

export function levelFromXp(xp: number): number {
  return Math.floor((1 + Math.sqrt(1 + (4 * Math.max(0, xp)) / 50)) / 2);
}

export function levelTitle(level: number): string {
  if (level <= 2) return "Explorer";
  if (level <= 4) return "Learner";
  if (level <= 7) return "Scholar";
  if (level <= 11) return "Thinker";
  return "Master";
}

export function levelInfo(xp: number) {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return {
    level,
    title: levelTitle(level),
    intoLevel: xp - start,
    needed: end - start,
    percent: Math.min(100, Math.round(((xp - start) / (end - start)) * 100)),
  };
}

// ---------- Badges ----------

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: (p: Progress) => boolean;
}

export const BADGES: Badge[] = [
  { id: "first-step", name: "First Step", icon: "👣", description: "Finish your first activity.", earned: (p) => p.quizzesDone >= 1 },
  { id: "on-a-roll", name: "On a Roll", icon: "🎯", description: "Finish 10 activities.", earned: (p) => p.quizzesDone >= 10 },
  { id: "xp-100", name: "Rising Star", icon: "⭐", description: "Earn 100 XP.", earned: (p) => p.xp >= 100 },
  { id: "xp-500", name: "Brainiac", icon: "🧠", description: "Earn 500 XP.", earned: (p) => p.xp >= 500 },
  { id: "xp-1000", name: "Legend", icon: "👑", description: "Earn 1000 XP.", earned: (p) => p.xp >= 1000 },
  { id: "streak-3", name: "Hot Streak", icon: "🔥", description: "Learn 3 days in a row.", earned: (p) => p.streak.best >= 3 },
  { id: "streak-7", name: "Unstoppable", icon: "🚀", description: "Learn 7 days in a row.", earned: (p) => p.streak.best >= 7 },
  { id: "level-5", name: "Scholar", icon: "🎓", description: "Reach level 5.", earned: (p) => levelFromXp(p.xp) >= 5 },
];

const BADGE_IDS = new Set(BADGES.map((b) => b.id));

// ---------- Daily missions ----------

export interface Mission {
  id: string;
  title: string;
  goal: number;
  value: (p: Progress, today: string) => number;
}

export const MISSIONS: Mission[] = [
  { id: "xp-30", title: "Earn 30 XP today", goal: 30, value: (p) => p.today.xp },
  { id: "two-activities", title: "Finish 2 activities today", goal: 2, value: (p) => p.today.activities },
  { id: "streak", title: "Keep your streak alive", goal: 1, value: (p, today) => (p.streak.lastDay === today ? 1 : 0) },
];

// ---------- Days and streaks ----------

/** Local calendar day like "2026-10-04" (the student's own clock). */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function yesterdayKey(now: Date): string {
  const copy = new Date(now);
  copy.setDate(copy.getDate() - 1);
  return dayKey(copy);
}

// ---------- Applying an activity ----------

export interface ActivityResult {
  next: Progress;
  newBadges: string[];
  leveledUpTo: number | null;
}

export function applyActivity(prev: Progress, xp: number, now: Date): ActivityResult {
  const today = dayKey(now);
  const earnedXp = Math.max(0, Math.min(Math.floor(xp), 10_000));

  let current = prev.streak.current;
  if (prev.streak.lastDay === today) {
    current = Math.max(current, 1);
  } else if (prev.streak.lastDay === yesterdayKey(now)) {
    current += 1;
  } else {
    current = 1;
  }

  const base = prev.today.date === today ? prev.today : { date: today, xp: 0, activities: 0 };

  const next: Progress = {
    xp: prev.xp + earnedXp,
    gems: prev.gems + Math.floor(earnedXp / 10),
    quizzesDone: prev.quizzesDone + 1,
    streak: { current, best: Math.max(prev.streak.best, current), lastDay: today },
    badges: prev.badges,
    today: { date: today, xp: base.xp + earnedXp, activities: base.activities + 1 },
  };

  const newBadges = BADGES.filter((b) => !prev.badges.includes(b.id) && b.earned(next)).map((b) => b.id);
  next.badges = [...prev.badges, ...newBadges];

  const before = levelFromXp(prev.xp);
  const after = levelFromXp(next.xp);
  return { next, newBadges, leveledUpTo: after > before ? after : null };
}

/** The streak shown on screen: it is only alive if you learned today or yesterday. */
export function liveStreak(p: Progress, now: Date): number {
  const today = dayKey(now);
  if (p.streak.lastDay === today || p.streak.lastDay === yesterdayKey(now)) return p.streak.current;
  return 0;
}

// ---------- Reading saved data safely ----------

function int(value: unknown, max = 1_000_000): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.min(Math.floor(value), max)
    : 0;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Saved data can be old or edited by hand. Never trust it. */
export function parseProgress(raw: unknown): Progress {
  if (typeof raw !== "object" || raw === null) return EMPTY_PROGRESS;
  const d = raw as Record<string, unknown>;
  const s = (typeof d.streak === "object" && d.streak !== null ? d.streak : {}) as Record<string, unknown>;
  const t = (typeof d.today === "object" && d.today !== null ? d.today : {}) as Record<string, unknown>;
  const day = (v: unknown) => (typeof v === "string" && DAY.test(v) ? v : "");
  return {
    xp: int(d.xp),
    gems: int(d.gems),
    quizzesDone: int(d.quizzesDone),
    streak: { current: int(s.current, 10_000), best: int(s.best, 10_000), lastDay: day(s.lastDay) },
    badges: Array.isArray(d.badges)
      ? [...new Set(d.badges.filter((b): b is string => typeof b === "string" && BADGE_IDS.has(b)))]
      : [],
    today: { date: day(t.date), xp: int(t.xp), activities: int(t.activities, 10_000) },
  };
}
