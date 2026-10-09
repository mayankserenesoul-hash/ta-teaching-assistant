"use client";

import { useCallback, useEffect, useState } from "react";

interface Student {
  id: string;
  nickname: string;
  hidden: boolean;
  xp: number;
  activities: number;
  createdAt: string;
}

type Action = "hide" | "unhide" | "reset" | "rename" | "delete";

const CONFIRM: Partial<Record<Action, string>> = {
  reset: "Delete this student's XP and history?",
  rename: "Replace this nickname with a neutral one like Student1234?",
  delete: "Delete this account for good? This cannot be undone.",
};

export default function AdminUsers() {
  const [query, setQuery] = useState("");
  const [students, setStudents] = useState<Student[] | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async (q: string) => {
    try {
      const res = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`, { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; users?: Student[]; message?: string };
      if (data.ok && data.users) {
        setStudents(data.users);
        setMessage("");
      } else {
        setStudents([]);
        setMessage(data.message ?? "Couldn't load students.");
      }
    } catch {
      setStudents([]);
      setMessage("Couldn't connect.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(query), 250);
    return () => window.clearTimeout(timer);
  }, [query, load]);

  async function run(student: Student, action: Action) {
    const ask = CONFIRM[action];
    if (ask && !window.confirm(`${ask}\n\nStudent: ${student.nickname}`)) return;
    try {
      const res = await fetch(`/api/admin/users/${student.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      setMessage(data.ok ? "Done." : (data.message ?? "That didn't work."));
    } catch {
      setMessage("Couldn't connect.");
    }
    void load(query);
  }

  const btn = "rounded-lg border border-white/15 px-3 py-1 text-xs text-white hover:bg-white/10";

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Students</h2>
      <p className="mt-1 text-sm text-slate-400">
        Hide removes someone from the leaderboard. Rename fixes an unsuitable nickname. Reset clears XP and history.
      </p>
      <label htmlFor="student-search" className="sr-only">Search students by nickname</label>
      <input
        id="student-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by nickname"
        maxLength={40}
        className="mt-4 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-white"
      />
      {message && <p role="status" className="mt-3 text-sm text-amber-200">{message}</p>}
      {!students && <p className="mt-4 text-slate-400">Loading…</p>}
      {students && students.length === 0 && !message && <p className="mt-4 text-slate-400">No students found.</p>}
      {students && students.length > 0 && (
        <ul className="mt-4 space-y-2">
          {students.map((s) => (
            <li key={s.id} className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 text-white">
                  <strong className="wrap-break-word">{s.nickname}</strong>
                  {s.hidden && <span className="ml-2 rounded-full bg-rose-400/20 px-2 py-0.5 text-xs text-rose-200">hidden</span>}
                </p>
                <p className="text-xs text-slate-400">
                  {s.xp} XP · {s.activities} activities · joined {new Date(s.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={btn} onClick={() => run(s, s.hidden ? "unhide" : "hide")}>
                  {s.hidden ? "Show on leaderboard" : "Hide from leaderboard"}
                </button>
                <button type="button" className={btn} onClick={() => run(s, "rename")}>Rename</button>
                <button type="button" className={btn} onClick={() => run(s, "reset")}>Reset progress</button>
                <button type="button" className={`${btn} text-rose-200`} onClick={() => run(s, "delete")}>Delete account</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
