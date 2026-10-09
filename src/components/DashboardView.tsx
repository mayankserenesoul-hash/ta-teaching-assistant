"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BADGES,
  levelInfo,
  liveStreak,
  MISSIONS,
  dayKey,
} from "@/lib/progress/model";
import HistoryCard from "@/components/HistoryCard";
import LeaderboardCard from "@/components/LeaderboardCard";
import { resetProgress } from "@/lib/progress/storage";
import { useProgress } from "@/lib/progress/useProgress";

function Bar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      className="h-2.5 overflow-hidden rounded-full bg-white/10"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default function DashboardView() {
  const progress = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!progress) {
    return <p className="text-slate-400" role="status">Loading your progress…</p>;
  }

  const now = new Date();
  const today = dayKey(now);
  const info = levelInfo(progress.xp);
  const streak = liveStreak(progress, now);
  const earned = new Set(progress.badges);
  const empty = progress.quizzesDone === 0;

  const stats = [
    { label: "Total XP", value: progress.xp, icon: "⚡" },
    { label: "Gems", value: progress.gems, icon: "💎" },
    { label: "Day streak", value: streak, icon: "🔥" },
    { label: "Best streak", value: progress.streak.best, icon: "🏅" },
    { label: "Activities done", value: progress.quizzesDone, icon: "✅" },
  ];

  return (
    <div className="space-y-8">
      <section className="glass rounded-3xl p-6 sm:p-8">
        <p className="text-sm text-slate-400">Your level</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-3">
          <h2 className="font-display text-4xl font-bold text-white">Level {info.level}</h2>
          <span className="text-lg font-semibold text-cyan-300">{info.title}</span>
        </div>
        <div className="mt-4">
          <Bar percent={info.percent} label="Progress to next level" />
          <p className="mt-2 text-sm text-slate-400">
            {info.intoLevel} / {info.needed} XP to level {info.level + 1}
          </p>
        </div>
        {empty && (
          <div className="mt-6">
            <p className="text-slate-300">Nothing here yet. Finish a quiz, game or exam to start earning XP!</p>
            <Link href="/learn" className="btn-primary mt-4 inline-block rounded-lg px-5 py-2.5 text-sm">
              Start learning
            </Link>
          </div>
        )}
      </section>

      <section aria-label="Your stats" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4 text-center">
            <p className="text-2xl" aria-hidden="true">{s.icon}</p>
            <p className="font-display mt-1 text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-slate-400">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-white">Today&apos;s missions</h2>
        <ul className="mt-5 space-y-5">
          {MISSIONS.map((m) => {
            const value = Math.min(m.value(progress, today), m.goal);
            const done = value >= m.goal;
            return (
              <li key={m.id}>
                <div className="flex items-center justify-between gap-3">
                  <p className={done ? "text-emerald-300" : "text-slate-200"}>
                    {done ? "✓ " : ""}{m.title}
                  </p>
                  <p className="text-sm text-slate-400">{value}/{m.goal}</p>
                </div>
                <div className="mt-2">
                  <Bar percent={Math.round((value / m.goal) * 100)} label={m.title} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-white">
          Badges <span className="text-base font-normal text-slate-400">({earned.size}/{BADGES.length})</span>
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {BADGES.map((b) => {
            const has = earned.has(b.id);
            return (
              <li
                key={b.id}
                className={`rounded-2xl border p-4 text-center ${
                  has ? "border-amber-300/40 bg-amber-300/10" : "border-white/10 opacity-50"
                }`}
              >
                <p className={`text-3xl ${has ? "" : "grayscale"}`} aria-hidden="true">{b.icon}</p>
                <p className="mt-1 font-semibold text-white">{b.name}</p>
                <p className="mt-1 text-xs text-slate-400">{b.description}</p>
                <p className="sr-only">{has ? "Unlocked" : "Locked"}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <HistoryCard />
      <LeaderboardCard />

      <section className="text-center">
        <p className="text-xs text-slate-500">Your progress is saved on this device only.</p>
        {!confirmReset ? (
          <button type="button" onClick={() => setConfirmReset(true)} className="mt-2 text-xs text-slate-400 underline hover:text-white">
            Reset my progress
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <p role="alert" className="text-sm text-amber-200">Delete all XP, streaks and badges on this device?</p>
            <button type="button" onClick={() => { resetProgress(); setConfirmReset(false); }} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400">
              Yes, reset
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10">
              Keep it
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
