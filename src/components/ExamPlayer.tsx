"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChoiceButton } from "@/components/QuizPlayer";
import { addQuizResult } from "@/lib/progress/storage";
import { playSound } from "@/lib/sound";
import {
  correctAnswerText,
  isCorrect,
  type Question,
  type Response,
} from "@/lib/quiz/schema";

interface Props {
  classNum: number;
  subjectName: string;
  topic: string;
  language: "en" | "hi" | "sa";
  tutorHref: string;
  modesHref: string;
}

type Phase = "intro" | "loading" | "error" | "playing" | "results";

const QUESTION_COUNT = 10;
const EXAM_SECONDS = 12 * 60;
const XP_PER_MARK = 5;

const button =
  "rounded-full px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${button} bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 hover:brightness-110`;
const secondary = `${button} border border-white/20 text-white hover:bg-white/10`;

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function isAnswered(value: Response | undefined): boolean {
  return value !== undefined && value !== "";
}

export default function ExamPlayer(props: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [message, setMessage] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, Response>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const [confirming, setConfirming] = useState(false);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [totalXp, setTotalXp] = useState<number | null>(null);
  const endAt = useRef(0);

  async function start() {
    setPhase("loading");
    setMessage("");
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classNum: props.classNum,
          subjectName: props.subjectName,
          topic: props.topic,
          language: props.language,
          difficulty: "medium",
          count: QUESTION_COUNT,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        questions?: Question[];
      };
      if (!res.ok || !data.ok || !data.questions?.length) {
        setMessage(data.message || "TA couldn't make the exam right now. Please try again.");
        setPhase("error");
        return;
      }
      setQuestions(data.questions);
      setAnswers({});
      setCurrent(0);
      setConfirming(false);
      setSecondsLeft(EXAM_SECONDS);
      endAt.current = Date.now() + EXAM_SECONDS * 1000;
      setPhase("playing");
    } catch {
      setMessage("Can't reach TA. Check your internet and try again.");
      setPhase("error");
    }
  }

  const finish = useCallback(() => {
    if (phase !== "playing") return;
    const marks = questions.filter(
      (q, i) => isAnswered(answers[i]) && isCorrect(q, answers[i]),
    ).length;
    const xp = marks * XP_PER_MARK;
    setUsedSeconds(EXAM_SECONDS - secondsLeft);
    setEarnedXp(xp);
    setTotalXp(addQuizResult(xp).xp);
    setPhase("results");
    playSound("finish");
  }, [phase, questions, answers, secondsLeft]);

  // Count the clock down using the real time, so it stays correct even if the tab sleeps.
  useEffect(() => {
    if (phase !== "playing") return;
    const id = window.setInterval(() => {
      setSecondsLeft(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Time is up: hand in automatically.
  useEffect(() => {
    if (phase === "playing" && secondsLeft <= 0) finish();
  }, [phase, secondsLeft, finish]);

  function setAnswer(value: Response) {
    setAnswers((prev) => ({ ...prev, [current]: value }));
  }

  if (phase === "intro" || phase === "error") {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <p className="text-5xl" aria-hidden="true">⏱️</p>
        <h2 className="font-display mt-4 text-2xl font-bold text-white">Exam Mode</h2>
        <ul className="mx-auto mt-3 max-w-md space-y-1 text-left text-slate-300">
          <li>• {QUESTION_COUNT} questions, 1 mark each</li>
          <li>• {EXAM_SECONDS / 60} minutes. The exam hands in by itself when time ends.</li>
          <li>• No hints and no answers until you hand in</li>
          <li>• You can go back and change answers</li>
        </ul>
        {phase === "error" && (
          <p role="alert" className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">
            {message}
          </p>
        )}
        <button type="button" onClick={start} className={`${primary} mt-8`}>
          {phase === "error" ? "Try again" : "Start exam"}
        </button>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="glass rounded-3xl p-10 text-center" role="status" aria-live="polite">
        <p className="animate-pulse text-5xl" aria-hidden="true">🤖</p>
        <p className="mt-4 text-slate-300">TA is preparing your exam paper…</p>
      </div>
    );
  }

  if (phase === "results") {
    const rows = questions.map((q, i) => ({
      q,
      given: answers[i],
      answered: isAnswered(answers[i]),
      correct: isAnswered(answers[i]) && isCorrect(q, answers[i]),
    }));
    const marks = rows.filter((r) => r.correct).length;
    const skipped = rows.filter((r) => !r.answered).length;
    const percent = Math.round((marks / rows.length) * 100);
    const weak = [...new Set(rows.filter((r) => !r.correct).map((r) => r.q.concept))];

    return (
      <div className="space-y-6">
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-5xl" aria-hidden="true">{percent >= 80 ? "🏆" : percent >= 50 ? "👍" : "💪"}</p>
          <h2 className="font-display mt-3 text-3xl font-bold text-white">Exam finished</h2>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">Marks</dt>
              <dd className="font-display text-2xl font-bold text-white">{marks}/{rows.length}</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">Percentage</dt>
              <dd className="font-display text-2xl font-bold text-white">{percent}%</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">Time used</dt>
              <dd className="font-display text-2xl font-bold text-white">{clock(usedSeconds)}</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">XP earned</dt>
              <dd className="font-display text-2xl font-bold text-amber-300">+{earnedXp}</dd>
            </div>
          </dl>
          {skipped > 0 && <p className="mt-3 text-sm text-slate-400">Skipped: {skipped}</p>}
          {totalXp !== null && <p className="mt-1 text-sm text-slate-400">Your total XP: {totalXp}</p>}
        </div>

        {weak.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-lg font-semibold text-white">Ideas to revise</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {weak.map((w) => (
                <li key={w} className="rounded-full bg-rose-400/15 px-3 py-1 text-sm text-rose-200">{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="glass rounded-3xl p-6">
          <h3 className="font-display text-lg font-semibold text-white">Full answer review</h3>
          <ol className="mt-4 space-y-4">
            {rows.map((r, i) => (
              <li key={i} className="rounded-2xl bg-white/5 p-4">
                <p className="font-medium text-white">
                  <span className={r.correct ? "text-emerald-300" : "text-rose-300"}>
                    {r.correct ? "✓" : r.answered ? "✗" : "–"}
                  </span>{" "}
                  {i + 1}. {r.q.question}
                </p>
                {!r.correct && (
                  <p className="mt-2 text-sm text-emerald-300">Correct answer: {correctAnswerText(r.q)}</p>
                )}
                <p className="mt-1 text-sm text-slate-300">{r.q.explanation}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={start} className={primary}>New exam</button>
          <Link href={props.tutorHref} className={secondary}>Ask TA</Link>
          <Link href={props.modesHref} className={secondary}>Continue learning</Link>
        </div>
        <p className="text-center text-xs text-slate-500">Questions written by live AI. AI can make mistakes, so check with your teacher if unsure.</p>
      </div>
    );
  }

  // ---------- Playing ----------
  const q = questions[current];
  const given = answers[current];
  const unanswered = questions.filter((_, i) => !isAnswered(answers[i])).length;
  const lowTime = secondsLeft <= 60;

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-400">Question {current + 1} of {questions.length}</p>
        <p
          className={`font-mono text-lg font-semibold ${lowTime ? "text-rose-300" : "text-cyan-300"}`}
          role="timer"
          aria-label={`Time left ${clock(secondsLeft)}`}
        >
          ⏱ {clock(secondsLeft)}
        </p>
      </div>

      <nav aria-label="Question list" className="mt-4 flex flex-wrap gap-2">
        {questions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => { setCurrent(i); setConfirming(false); }}
            aria-label={`Go to question ${i + 1}${isAnswered(answers[i]) ? ", answered" : ""}`}
            aria-current={i === current}
            className={`h-9 w-9 rounded-full border text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
              i === current
                ? "border-cyan-300 bg-cyan-300/20 text-white"
                : isAnswered(answers[i])
                  ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-200"
                  : "border-white/15 text-slate-300 hover:bg-white/10"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <h2 className="font-display mt-6 text-xl font-semibold text-white sm:text-2xl">{q.question}</h2>

      <div className="mt-6 grid gap-3">
        {q.type === "mcq" &&
          q.options.map((option, i) => (
            <ChoiceButton key={i} label={option} selected={given === i} locked={false} state="idle" onClick={() => setAnswer(i)} />
          ))}
        {q.type === "truefalse" &&
          [true, false].map((value) => (
            <ChoiceButton key={String(value)} label={value ? "True" : "False"} selected={given === value} locked={false} state="idle" onClick={() => setAnswer(value)} />
          ))}
        {q.type === "fill" && (
          <input
            type="text"
            value={typeof given === "string" ? given : ""}
            maxLength={60}
            onChange={(e) => setAnswer(e.target.value)}
            aria-label="Your answer"
            placeholder="Type your answer"
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
          />
        )}
      </div>

      {confirming && (
        <p role="alert" className="mt-6 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">
          You have {unanswered} unanswered question{unanswered === 1 ? "" : "s"}. Hand in anyway?
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <button type="button" className={secondary} disabled={current === 0} onClick={() => { setCurrent(current - 1); setConfirming(false); }}>Previous</button>
          <button type="button" className={secondary} disabled={current === questions.length - 1} onClick={() => { setCurrent(current + 1); setConfirming(false); }}>Next</button>
        </div>
        {!confirming || unanswered === 0 ? (
          <button type="button" className={primary} onClick={() => (unanswered > 0 ? setConfirming(true) : finish())}>
            Hand in
          </button>
        ) : (
          <div className="flex gap-3">
            <button type="button" className={secondary} onClick={() => setConfirming(false)}>Keep working</button>
            <button type="button" className={primary} onClick={finish}>Yes, hand in</button>
          </div>
        )}
      </div>
    </div>
  );
}
