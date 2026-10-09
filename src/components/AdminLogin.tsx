"use client";

import { useState, type FormEvent } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as { ok: boolean; message?: string } | null;
      if (data?.ok) {
        window.location.reload();
        return;
      }
      setError(data?.message ?? "Couldn't log in. Please try again.");
    } catch {
      setError("Couldn't connect. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass mx-auto max-w-sm rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Admin login</h2>
      <label htmlFor="admin-password" className="mt-5 block text-sm text-slate-300">
        Admin password
      </label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        maxLength={200}
        required
        className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white"
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-300">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn-primary mt-5 w-full rounded-xl px-6 py-3 disabled:opacity-60">
        {busy ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
