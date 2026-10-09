"use client";

import Link from "next/link";
import { levelFromXp, liveStreak } from "@/lib/progress/model";
import { useProgress } from "@/lib/progress/useProgress";

export default function XpChip() {
  const progress = useProgress();
  const streak = progress ? liveStreak(progress, new Date()) : 0;

  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      aria-label={
        progress
          ? `My progress: level ${levelFromXp(progress.xp)}, ${progress.xp} XP, ${streak} day streak`
          : "My progress"
      }
    >
      {progress ? (
        <>
          <span className="font-semibold text-cyan-300">Lv {levelFromXp(progress.xp)}</span>
          <span className="hidden text-amber-300 sm:inline">{progress.xp} XP</span>
          <span aria-hidden="true">🔥{streak}</span>
        </>
      ) : (
        <span>My progress</span>
      )}
    </Link>
  );
}
