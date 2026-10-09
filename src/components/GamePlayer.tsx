"use client";

import Link from "next/link";
import { useState } from "react";
import { addQuizResult } from "@/lib/progress/storage";
import { playSound } from "@/lib/sound";

interface Pair {
  term: string;
  match: string;
}

interface Props {
  classNum: number;
  subjectName: string;
  topic: string;
  language: "en" | "hi" | "sa";
  tutorHref: string;
  modesHref: string;
}

type Phase = "intro" | "loading" | "error" | "playing" | "results";

const button =
  "rounded-full px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${button} bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 hover:brightness-110`;
const secondary = `${button} border border-white/20 text-white hover:bg-white/10`;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GamePlayer(props: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [message, setMessage] = useState("");
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [rightOrder, setRightOrder] = useState<number[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [wrong, setWrong] = useState<{ left: number; right: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [totalXp, setTotalXp] = useState<number | null>(null);

  async function start() {
    setPhase("loading");
    setMessage("");
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "match",
          classNum: props.classNum,
          subjectName: props.subjectName,
          topic: props.topic,
          language: props.language,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string; pairs?: Pair[] };
      if (!res.ok || !data.ok || !data.pairs?.length) {
        setMessage(data.message || "TA couldn't make the game right now. Please try again.");
        setPhase("error");
        return;
      }
      setPairs(data.pairs);
      setRightOrder(shuffle(data.pairs.map((_, i) => i)));
      setSolved([]);
      setSelectedLeft(null);
      setWrong(null);
      setMistakes(0);
      setPhase("playing");
    } catch {
      setMessage("Can't reach TA. Check your internet and try again.");
      setPhase("error");
    }
  }

  function chooseRight(rightIndex: number) {
    if (selectedLeft === null || solved.includes(rightIndex)) return;
    if (selectedLeft === rightIndex) {
      playSound("correct");
      const nextSolved = [...solved, rightIndex];
      setSolved(nextSolved);
      setSelectedLeft(null);
      setWrong(null);
      if (nextSolved.length === pairs.length) {
        const xp = Math.max(5, pairs.length * 5 - mistakes * 2);
        setEarnedXp(xp);
        setTotalXp(addQuizResult(xp).xp);
        setPhase("results");
        playSound("finish");
      }
    } else {
      playSound("wrong");
      setMistakes((m) => m + 1);
      setWrong({ left: selectedLeft, right: rightIndex });
      setSelectedLeft(null);
    }
  }

  if (phase === "intro" || phase === "error") {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <p className="text-5xl" aria-hidden="true">🎮</p>
        <h2 className="font-display mt-4 text-2xl font-bold text-white">Match-Up Game</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-400">
          Match each term on the left with its meaning on the right. Fewer mistakes means more XP.
        </p>
        {phase === "error" && (
          <p role="alert" className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">
            {message}
          </p>
        )}
        <button type="button" onClick={start} className={`${primary} mt-8`}>
          {phase === "error" ? "Try again" : "Start game"}
        </button>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="glass rounded-3xl p-10 text-center" role="status" aria-live="polite">
        <p className="animate-pulse text-5xl" aria-hidden="true">🤖</p>
        <p className="mt-4 text-slate-300">TA is building your game…</p>
      </div>
    );
  }

  if (phase === "results") {
    return (
      <div className="space-y-6">
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-5xl" aria-hidden="true">{mistakes === 0 ? "🏆" : "🎉"}</p>
          <h2 className="font-display mt-3 text-3xl font-bold text-white">
            {mistakes === 0 ? "Perfect match!" : "All matched!"}
          </h2>
          <p className="mt-2 text-slate-300">
            {pairs.length} pairs, {mistakes} mistake{mistakes === 1 ? "" : "s"}.
          </p>
          <p className="font-display mt-4 text-3xl font-bold text-amber-300">+{earnedXp} XP</p>
          {totalXp !== null && <p className="mt-1 text-sm text-slate-400">Your total XP: {totalXp}</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={start} className={primary}>Play again</button>
          <Link href={props.tutorHref} className={secondary}>Ask TA</Link>
          <Link href={props.modesHref} className={secondary}>Continue learning</Link>
        </div>
        <p className="text-center text-xs text-slate-500">Game written by live AI. AI can make mistakes, so check with your teacher if unsure.</p>
      </div>
    );
  }

  const tile = "w-full rounded-2xl border px-4 py-3 text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300";

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <p>Matched {solved.length} of {pairs.length}</p>
        <p>Mistakes: {mistakes}</p>
      </div>
      <p className="mt-3 text-slate-300" aria-live="polite">
        {selectedLeft === null ? "Pick a term on the left." : "Now pick its match on the right."}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <ul className="space-y-3">
          {pairs.map((pair, i) => {
            const done = solved.includes(i);
            const isWrong = wrong?.left === i;
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => { setSelectedLeft(i); setWrong(null); }}
                  aria-pressed={selectedLeft === i}
                  className={`${tile} ${
                    done ? "border-emerald-400 bg-emerald-400/15 text-emerald-100"
                    : isWrong ? "border-rose-400 bg-rose-400/15 text-rose-100"
                    : selectedLeft === i ? "border-cyan-300 bg-cyan-300/15 text-white"
                    : "border-white/15 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {pair.term}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="space-y-3">
          {rightOrder.map((pairIndex) => {
            const done = solved.includes(pairIndex);
            const isWrong = wrong?.right === pairIndex;
            return (
              <li key={pairIndex}>
                <button
                  type="button"
                  disabled={done || selectedLeft === null}
                  onClick={() => chooseRight(pairIndex)}
                  className={`${tile} ${
                    done ? "border-emerald-400 bg-emerald-400/15 text-emerald-100"
                    : isWrong ? "border-rose-400 bg-rose-400/15 text-rose-100"
                    : "border-white/15 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {pairs[pairIndex].match}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {wrong && <p role="alert" className="mt-4 text-sm text-rose-300">Not a match. Try again!</p>}
    </div>
  );
}
