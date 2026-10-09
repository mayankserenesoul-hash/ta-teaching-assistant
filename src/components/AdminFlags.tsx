"use client";

import { useEffect, useState } from "react";

interface Flags {
  ai: boolean;
  signups: boolean;
  leaderboard: boolean;
}

const ROWS: { key: keyof Flags; title: string; help: string }[] = [
  { key: "ai", title: "AI features", help: "Ask TA, quizzes, revision, flashcards, games, exams and tutoring. Turn off if the AI is broken or too costly." },
  { key: "signups", title: "New sign-ups", help: "Whether new students can make accounts. Existing students can still log in." },
  { key: "leaderboard", title: "Leaderboard", help: "Whether the leaderboard is shown on the dashboard." },
];

export default function AdminFlags() {
  const [flags, setFlags] = useState<Flags | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/flags", { cache: "no-store" })
      .then((res) => res.json())
      .then((d: { ok: boolean; flags?: Flags }) => d.ok && d.flags && setFlags(d.flags))
      .catch(() => setMessage("Couldn't load the switches."));
  }, []);

  async function toggle(key: keyof Flags) {
    if (!flags) return;
    const next = { ...flags, [key]: !flags[key] };
    setFlags(next);
    setMessage("");
    try {
      const res = await fetch("/api/admin/flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (data.ok) {
        setMessage("Saved. It takes effect within about 10 seconds.");
      } else {
        setFlags(flags);
        setMessage(data.message ?? "Couldn't save.");
      }
    } catch {
      setFlags(flags);
      setMessage("Couldn't connect.");
    }
  }

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Feature switches</h2>
      {!flags && <p className="mt-3 text-slate-400">Loading…</p>}
      {flags && (
        <ul className="mt-4 space-y-3">
          {ROWS.map((row) => (
            <li key={row.key} className="flex items-start justify-between gap-4 rounded-2xl bg-white/5 px-4 py-3">
              <div>
                <p id={`flag-${row.key}`} className="font-semibold text-white">{row.title}</p>
                <p className="text-sm text-slate-400">{row.help}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={flags[row.key]}
                aria-labelledby={`flag-${row.key}`}
                onClick={() => toggle(row.key)}
                className={`mt-1 w-20 shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
                  flags[row.key] ? "bg-emerald-400 text-slate-900" : "bg-slate-600 text-white"
                }`}
              >
                {flags[row.key] ? "ON" : "OFF"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p role="status" className="mt-3 text-sm text-amber-200">{message}</p>}
    </section>
  );
}
