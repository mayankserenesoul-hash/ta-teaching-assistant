import { applyActivity, EMPTY_PROGRESS, parseProgress, type Progress } from "./model";
import { pushActivity } from "./sync";

const KEY = "ta.progress.v1";
export const PROGRESS_EVENT = "ta:progress";

export interface RewardDetail {
  newBadges: string[];
  leveledUpTo: number | null;
}

export type { Progress };

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? parseProgress(JSON.parse(raw)) : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

/** Saves progress in this browser and tells the rest of the page about it. */
export function saveProgress(progress: Progress, detail: RewardDetail = { newBadges: [], leveledUpTo: null }) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage blocked (private mode): everything still works, progress just isn't kept.
  }
  window.dispatchEvent(new CustomEvent<RewardDetail>(PROGRESS_EVENT, { detail }));
}

/**
 * Call this once when a student finishes any activity.
 * The screen updates at once. If the student is logged in, the server is told too,
 * and the server's numbers replace ours (the server is the boss).
 */
export function recordActivity(xp: number): Progress {
  const { next, newBadges, leveledUpTo } = applyActivity(loadProgress(), xp, new Date());
  saveProgress(next, { newBadges, leveledUpTo });

  void pushActivity(xp).then((fromServer) => {
    if (fromServer) saveProgress(fromServer);
  });

  return next;
}

/** Old name, still used by the quiz, exam and game screens. */
export function addQuizResult(xp: number): Progress {
  return recordActivity(xp);
}

export function resetProgress() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(
    new CustomEvent<RewardDetail>(PROGRESS_EVENT, { detail: { newBadges: [], leveledUpTo: null } }),
  );
}
