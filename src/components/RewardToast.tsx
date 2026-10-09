"use client";

import { useEffect, useState } from "react";
import { BADGES } from "@/lib/progress/model";
import { playSound } from "@/lib/sound";
import { PROGRESS_EVENT, type RewardDetail } from "@/lib/progress/storage";

/** Pops up for a few seconds when a student levels up or unlocks a badge. */
export default function RewardToast() {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    let timer: number | undefined;
    function onProgress(event: Event) {
      const detail = (event as CustomEvent<RewardDetail>).detail;
      if (!detail) return;
      const next: string[] = [];
      if (detail.leveledUpTo) next.push(`🎉 Level up! You reached level ${detail.leveledUpTo}.`);
      for (const id of detail.newBadges) {
        const badge = BADGES.find((b) => b.id === id);
        if (badge) next.push(`${badge.icon} Badge unlocked: ${badge.name}`);
      }
      if (next.length === 0) return;
      setLines(next);
      playSound("levelup");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLines([]), 6000);
    }
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onProgress);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {lines.length > 0 && (
        <div className="glass pointer-events-auto max-w-sm rounded-2xl border border-amber-300/40 px-5 py-4 text-center shadow-xl">
          {lines.map((line) => (
            <p key={line} className="font-semibold text-amber-200">{line}</p>
          ))}
          <button
            type="button"
            onClick={() => setLines([])}
            className="mt-2 text-xs text-slate-400 underline hover:text-white"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
