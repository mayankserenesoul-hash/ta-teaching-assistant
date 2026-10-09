"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/lib/auth/useUser";

interface Item {
  mode: string;
  classNum: number | null;
  subject: string | null;
  topic: string | null;
  xp: number;
  at: string;
}

const MODE_NAMES: Record<string, string> = {
  quiz: "Quiz",
  practice: "Practice",
  boss: "Boss Battle",
  exam: "Exam",
  games: "Mini Game",
  other: "Activity",
};

function when(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** The student's own recent activity. Only shown when logged in. */
export default function HistoryCard() {
  const { user } = useUser();
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch("/api/history", { cache: "no-store" })
      .then((res) => res.json())
      .then((d: { items: Item[] }) => setItems(d.items))
      .catch(() => setItems([]));
  }, [user]);

  if (!user) return null;

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">My learning history</h2>
      {!items && <p className="mt-3 text-slate-400" role="status">Loading…</p>}
      {items && items.length === 0 && (
        <p className="mt-3 text-slate-400">Nothing yet. Finish a quiz, game or exam and it will show up here.</p>
      )}
      {items && items.length > 0 && (
        <ul className="mt-5 space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-2.5">
              <span className="min-w-0 text-sm text-white">
                <strong>{MODE_NAMES[item.mode] ?? "Activity"}</strong>
                {item.topic ? ` · ${item.topic}` : ""}
                {item.subject ? <span className="text-slate-400"> ({item.subject}{item.classNum ? `, Class ${item.classNum}` : ""})</span> : null}
              </span>
              <span className="text-xs text-slate-400">
                {when(item.at)} · <span className="font-semibold text-amber-300">+{item.xp} XP</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
