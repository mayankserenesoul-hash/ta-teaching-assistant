"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AUTH_EVENT, useUser } from "@/lib/auth/useUser";

type Mode = "login" | "signup";

const field =
  "mt-1 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none";
const button =
  "rounded-full px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${button} bg-linear-to-r from-cyan-400 to-violet-500 text-slate-950 hover:brightness-110`;
const secondary = `${button} border border-white/20 text-white hover:bg-white/10`;

export default function AccountPanel() {
  const { loading, user, accounts } = useUser();
  const [mode, setMode] = useState<Mode>("signup");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [classNum, setClassNum] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup"
            ? { nickname, password, ...(classNum ? { classNum: Number(classNum) } : {}) }
            : { nickname, password },
        ),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message || "Something went wrong. Please try again.");
        return;
      }
      setPassword("");
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      setError("Can't reach TA. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setBusy(false);
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
  }

  if (loading) return <p className="text-slate-400" role="status">Loading…</p>;

  if (!accounts) {
    return (
      <div className="glass rounded-3xl p-8">
        <h2 className="font-display text-2xl font-bold text-white">Accounts are not set up</h2>
        <p className="mt-2 text-slate-400">
          This site has no database connected yet, so everyone learns as a guest. Your progress is saved on this device.
        </p>
        <Link href="/learn" className={`${primary} mt-6 inline-block`}>Keep learning</Link>
      </div>
    );
  }

  if (user) {
    return (
      <div className="glass rounded-3xl p-8">
        <p className="text-sm text-slate-400">Logged in as</p>
        <h2 className="font-display mt-1 text-3xl font-bold text-white">{user.nickname}</h2>
        {user.classNum && <p className="mt-1 text-slate-300">Class {user.classNum}</p>}
        <p className="mt-4 max-w-md text-sm text-slate-400">
          We only keep your nickname, your password (scrambled, nobody can read it) and your learning progress. No email, no real name.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard" className={primary}>My progress</Link>
          <button type="button" onClick={logout} disabled={busy} className={secondary}>Log out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-8">
      <div className="flex gap-2" role="tablist" aria-label="Account">
        {(["signup", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => { setMode(m); setError(""); }}
            className={`${button} border ${mode === m ? "border-cyan-300 bg-cyan-300/15 text-cyan-200" : "border-white/15 text-slate-300 hover:bg-white/10"}`}
          >
            {m === "signup" ? "Make an account" : "Log in"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="nick" className="text-sm text-slate-300">Nickname</label>
          <input id="nick" className={field} value={nickname} maxLength={40} autoComplete="username"
            onChange={(e) => setNickname(e.target.value)} required />
          {mode === "signup" && (
            <p className="mt-1 text-xs text-slate-500">3 to 20 letters or numbers. Don&apos;t use your real name. Others may see it on the leaderboard.</p>
          )}
        </div>

        <div>
          <label htmlFor="pass" className="text-sm text-slate-300">Password</label>
          <input id="pass" className={field} type={showPassword ? "text" : "password"} value={password} maxLength={128}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            onChange={(e) => setPassword(e.target.value)} required />
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>
          {mode === "signup" && (
            <p className="mt-1 text-xs text-slate-500">At least 8 characters. Write it down somewhere safe: we can&apos;t recover it by email.</p>
          )}
        </div>

        {mode === "signup" && (
          <div>
            <label htmlFor="cls" className="text-sm text-slate-300">Your class (optional)</label>
            <select id="cls" className={field} value={classNum} onChange={(e) => setClassNum(e.target.value)}>
              <option value="">Skip</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>Class {n}</option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>
        )}

        <button type="submit" disabled={busy || !nickname || !password} className={primary}>
          {busy ? "Please wait…" : mode === "signup" ? "Make my account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-400">
        Don&apos;t want an account? <Link href="/learn" className="text-cyan-300 hover:underline">Keep learning as a guest</Link>.
      </p>
    </div>
  );
}
