"use client";

import { useCallback, useEffect, useState } from "react";

interface LogEvent {
  id: string;
  at: string;
  level: string;
  event: string;
  details: unknown;
}

const LEVEL_STYLE: Record<string, string> = {
  info: "bg-cyan-400/15 text-cyan-200",
  warn: "bg-amber-400/15 text-amber-200",
  error: "bg-rose-400/20 text-rose-200",
};

export default function AdminLogs() {
  const [level, setLevel] = useState("all");
  const [events, setEvents] = useState<LogEvent[] | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async (lvl: string) => {
    try {
      const res = await fetch(`/api/admin/logs?level=${lvl}`, { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; events?: LogEvent[]; message?: string };
      if (data.ok && data.events) {
        setEvents(data.events);
        setMessage("");
      } else {
        setEvents([]);
        setMessage(data.message ?? "Couldn't load logs.");
      }
    } catch {
      setEvents([]);
      setMessage("Couldn't connect.");
    }
  }, []);

  useEffect(() => {
    void load(level);
  }, [level, load]);

  async function prune() {
    if (!window.confirm("Delete log lines older than 7 days?")) return;
    try {
      const res = await fetch("/api/admin/logs", { method: "DELETE" });
      const data = (await res.json()) as { ok: boolean; deleted?: number; message?: string };
      setMessage(data.ok ? `Deleted ${data.deleted ?? 0} old lines.` : (data.message ?? "Couldn't delete."));
    } catch {
      setMessage("Couldn't connect.");
    }
    void load(level);
  }

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-white">Logs</h2>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="log-level" className="sr-only">Show log level</label>
          <select
            id="log-level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 text-sm text-white"
          >
            <option value="all">All</option>
            <option value="error">Errors</option>
            <option value="warn">Warnings</option>
            <option value="info">Info</option>
          </select>
          <button type="button" onClick={() => load(level)} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white hover:bg-white/10">Refresh</button>
          <button type="button" onClick={prune} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white hover:bg-white/10">Clear old (7+ days)</button>
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-400">
        Shows AI failures, admin logins and admin actions. Students&apos; typed text and passwords are never saved here.
      </p>
      {message && <p role="status" className="mt-3 text-sm text-amber-200">{message}</p>}
      {!events && <p className="mt-4 text-slate-400">Loading…</p>}
      {events && events.length === 0 && !message && <p className="mt-4 text-slate-400">No log lines yet.</p>}
      {events && events.length > 0 && (
        <ul className="mt-4 max-h-96 space-y-2 overflow-y-auto pr-1">
          {events.map((e) => {
            const details = JSON.stringify(e.details);
            return (
              <li key={e.id} className="rounded-2xl bg-white/5 px-4 py-2.5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[e.level] ?? "bg-white/10 text-white"}`}>{e.level}</span>
                  <strong className="text-white">{e.event}</strong>
                  <span className="text-xs text-slate-500">{new Date(e.at).toLocaleString()}</span>
                </div>
                {details !== "{}" && <p className="mt-1 break-all text-xs text-slate-400">{details.slice(0, 300)}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
