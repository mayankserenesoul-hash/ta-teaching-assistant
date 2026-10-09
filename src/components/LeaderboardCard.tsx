"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROGRESS_EVENT } from "@/lib/progress/storage";

interface Entry {
  rank: number;
  nickname: string;
  xp: number;
  level: number;
}

interface Data {
  accounts: boolean;
  paused?: boolean;
  top: Entry[];
  me: { rank: number; xp: number; nickname: string } | null;
}

export default function LeaderboardCard() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function load() {
      fetch("/api/leaderboard", { cache: "no-store" })
        .then((res) => res.json())
        .then((d: Data & { ok: boolean }) => {
          setData(d);
          setFailed(!d.ok);
        })
        .catch(() => setFailed(true));
    }
    load();
    // Refresh shortly after an activity finishes, once the server has saved it.
    let timer: number | undefined;
    const onProgress = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(load, 1500);
    };
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(PROGRESS_EVENT, onProgress);
    };
  }, []);

  const meInTop = data?.me && data.top.some((e) => e.nickname === data.me?.nickname);

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Leaderboard</h2>

      {failed && <p className="mt-3 text-slate-400">The leaderboard couldn&apos;t load right now. Try again later.</p>}
      {!data && !failed && <p className="mt-3 text-slate-400" role="status">Loading…</p>}

      {data && !data.accounts && (
        <p className="mt-3 text-slate-400">The leaderboard needs accounts, which aren&apos;t set up on this site yet.</p>
      )}

      {data?.paused && (
        <p className="mt-3 text-slate-400">The leaderboard is taking a break right now. Check back soon!</p>
      )}

      {data && data.accounts && !data.paused && data.top.length === 0 && (
        <p className="mt-3 text-slate-400">No scores yet. Make an account and earn XP to be the first!</p>
      )}

      {data && data.top.length > 0 && (
        <ol className="mt-5 space-y-2">
          {data.top.map((e) => (
            <li
              key={e.rank}
              className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 ${
                data.me?.nickname === e.nickname ? "border border-cyan-300/50 bg-cyan-300/10" : "bg-white/5"
              }`}
            >
              <span className="w-8 text-center font-display font-bold text-amber-300">
                {e.rank === 1 ? "🥇" : e.rank === 2 ? "🥈" : e.rank === 3 ? "🥉" : e.rank}
              </span>
              <span className="min-w-0 flex-1 truncate text-white">{e.nickname}</span>
              <span className="text-xs text-slate-400">Lv {e.level}</span>
              <span className="w-20 text-right font-semibold text-cyan-300">{e.xp} XP</span>
            </li>
          ))}
        </ol>
      )}

      {data?.me && !meInTop && (
        <p className="mt-4 text-sm text-slate-300">
          You are <strong className="text-white">#{data.me.rank}</strong> with {data.me.xp} XP.
        </p>
      )}

      {data?.accounts && !data.paused && !data.me && (
        <p className="mt-4 text-sm text-slate-400">
          <Link href="/account" className="text-cyan-300 hover:underline">Log in or make an account</Link> to join the leaderboard.
        </p>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Scores are reported by each student&apos;s browser, so treat the board as friendly fun.
      </p>
    </section>
  );
}
