"use client";

import Link from "next/link";
import { useState } from "react";
import { addQuizResult } from "@/lib/progress/storage";
import { playSound } from "@/lib/sound";
import { QUIZ_VARIANTS, type QuizVariantId } from "@/lib/quiz/variants";
import {
  correctAnswerText,
  isCorrect,
  type Difficulty,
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
  variant: QuizVariantId;
}

type Phase = "intro" | "loading" | "error" | "playing" | "results";
interface Answer {
  question: Question;
  response: Response;
  correct: boolean;
}

const XP_PER_CORRECT = 10;
const PERFECT_BONUS = 20;

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Adaptive difficulty: do well and it gets harder, struggle and it gets easier. */
function nextDifficulty(current: Difficulty, accuracy: number): Difficulty {
  const order: Difficulty[] = ["easy", "medium", "hard"];
  const i = order.indexOf(current);
  if (accuracy >= 0.8) return order[Math.min(i + 1, 2)];
  if (accuracy < 0.5) return order[Math.max(i - 1, 0)];
  return current;
}

const button =
  "rounded-full px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${button} bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 hover:brightness-110`;
const secondary = `${button} border border-white/20 text-white hover:bg-white/10`;

export default function QuizPlayer(props: Props) {
  const cfg = QUIZ_VARIANTS[props.variant];
  const hasHearts = cfg.hearts !== null;
  const [phase, setPhase] = useState<Phase>("intro");
  const [difficulty, setDifficulty] = useState<Difficulty>(cfg.lockedLevel ?? "medium");
  const [message, setMessage] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(cfg.hearts ?? 0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [picked, setPicked] = useState<Response | null>(null);
  const [fillText, setFillText] = useState("");
  const [checked, setChecked] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [totalXp, setTotalXp] = useState<number | null>(null);

  async function start(level: Difficulty) {
    setDifficulty(level);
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
          difficulty: level,
          count: cfg.count,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        questions?: Question[];
      };
      if (!res.ok || !data.ok || !data.questions?.length) {
        setMessage(data.message || "TA couldn't make the quiz right now. Please try again.");
        setPhase("error");
        return;
      }
      setQuestions(data.questions);
      setIndex(0);
      setHearts(cfg.hearts ?? 0);
      setAnswers([]);
      setPicked(null);
      setFillText("");
      setChecked(false);
      setPhase("playing");
    } catch {
      setMessage("Can't reach TA. Check your internet and try again.");
      setPhase("error");
    }
  }

  function finish(all: Answer[]) {
    const correct = all.filter((a) => a.correct).length;
    const perfect = all.length === questions.length && correct === all.length;
    const xp =
      (correct * XP_PER_CORRECT + (perfect ? PERFECT_BONUS : 0)) *
      cfg.xpMultiplier;
    setEarnedXp(xp);
    setTotalXp(addQuizResult(xp).xp);
    setPhase("results");
    playSound("finish");
  }

  function check() {
    const q = questions[index];
    const response = q.type === "fill" ? fillText : picked;
    if (response === null || response === "") return;
    const correct = isCorrect(q, response);
    playSound(correct ? "correct" : "wrong");
    setAnswers((prev) => [...prev, { question: q, response, correct }]);
    if (!correct && hasHearts) setHearts((h) => h - 1);
    setChecked(true);
  }

  function next() {
    const outOfHearts = hasHearts && hearts <= 0;
    const last = index + 1 >= questions.length;
    if (outOfHearts || last) {
      finish(answers);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setFillText("");
    setChecked(false);
  }

  // ---------- Screens ----------
  if (phase === "intro" || phase === "error") {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <p className="text-5xl" aria-hidden="true">{cfg.icon}</p>
        <h2 className="font-display mt-4 text-2xl font-bold text-white">
          {cfg.label}: ready?
        </h2>
        <p className="mx-auto mt-2 max-w-md text-slate-400">
          {cfg.intro}
        </p>
        {phase === "error" && (
          <p role="alert" className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">
            {message}
          </p>
        )}
        {!cfg.lockedLevel && (
        <fieldset className="mt-6">
          <legend className="text-sm text-slate-300">Pick your level</legend>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                aria-pressed={difficulty === level}
                className={`${button} border ${
                  difficulty === level
                    ? "border-cyan-300 bg-cyan-300/15 text-cyan-200"
                    : "border-white/15 text-slate-300 hover:bg-white/10"
                }`}
              >
                {DIFFICULTY_LABEL[level]}
              </button>
            ))}
          </div>
        </fieldset>
        )}
        {cfg.lockedLevel && (
          <p className="mt-6 text-sm text-slate-300">
            Level: <strong className="text-cyan-300">{DIFFICULTY_LABEL[cfg.lockedLevel]}</strong>
          </p>
        )}
        <button type="button" onClick={() => start(difficulty)} className={`${primary} mt-8`}>
          {phase === "error" ? "Try again" : `Start ${cfg.label.toLowerCase()}`}
        </button>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="glass rounded-3xl p-10 text-center" role="status" aria-live="polite">
        <p className="animate-pulse text-5xl" aria-hidden="true">🤖</p>
        <p className="mt-4 text-slate-300">TA is writing your questions…</p>
      </div>
    );
  }

  if (phase === "results") {
    const correct = answers.filter((a) => a.correct).length;
    const total = questions.length;
    const accuracy = answers.length ? correct / answers.length : 0;
    const mistakes = answers.filter((a) => !a.correct);
    const weak = [...new Set(mistakes.map((m) => m.question.concept))];
    const upNext = cfg.lockedLevel ?? nextDifficulty(difficulty, accuracy);
    const outOfHearts = hasHearts && answers.length < total;

    return (
      <div className="space-y-6">
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-5xl" aria-hidden="true">
            {accuracy >= 0.8 ? "🏆" : accuracy >= 0.5 ? "👍" : "💪"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold text-white">
            {outOfHearts ? "Out of hearts!" : accuracy >= 0.8 ? "Great job!" : accuracy >= 0.5 ? "Good effort!" : "Keep going!"}
          </h2>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">Score</dt>
              <dd className="font-display text-2xl font-bold text-white">{correct}/{total}</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">Accuracy</dt>
              <dd className="font-display text-2xl font-bold text-white">{Math.round(accuracy * 100)}%</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <dt className="text-xs text-slate-400">XP earned</dt>
              <dd className="font-display text-2xl font-bold text-amber-300">+{earnedXp}</dd>
            </div>
          </dl>
          {totalXp !== null && (
            <p className="mt-3 text-sm text-slate-400">Your total XP: {totalXp}</p>
          )}
          {!cfg.lockedLevel && (
          <p className="mt-4 text-sm text-slate-300">
            Next level for you: <strong className="text-cyan-300">{DIFFICULTY_LABEL[upNext]}</strong>
          </p>
          )}
        </div>

        {weak.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-lg font-semibold text-white">Practise these ideas</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {weak.map((w) => (
                <li key={w} className="rounded-full bg-rose-400/15 px-3 py-1 text-sm text-rose-200">{w}</li>
              ))}
            </ul>
          </div>
        )}

        {mistakes.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <h3 className="font-display text-lg font-semibold text-white">Review your mistakes</h3>
            <ol className="mt-4 space-y-4">
              {mistakes.map((m, i) => (
                <li key={i} className="rounded-2xl bg-white/5 p-4">
                  <p className="font-medium text-white">{m.question.question}</p>
                  <p className="mt-2 text-sm text-emerald-300">Correct answer: {correctAnswerText(m.question)}</p>
                  <p className="mt-1 text-sm text-slate-300">{m.question.explanation}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => start(upNext)} className={primary}>Try again ({DIFFICULTY_LABEL[upNext]})</button>
          <Link href={props.tutorHref} className={secondary}>Ask TA</Link>
          <Link href={props.modesHref} className={secondary}>Continue learning</Link>
        </div>
        <p className="text-center text-xs text-slate-500">Questions written by live AI. AI can make mistakes, so check with your teacher if unsure.</p>
      </div>
    );
  }

  // ---------- Playing ----------
  const q = questions[index];
  const last = answers[answers.length - 1];
  const progressPct = Math.round((index / questions.length) * 100);

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-400">Question {index + 1} of {questions.length}</p>
        {hasHearts && (
          <p className="text-lg" aria-label={`${Math.max(hearts, 0)} hearts left`}>
            {Array.from({ length: cfg.hearts ?? 0 }, (_, i) => (i < hearts ? "❤️" : "🖤")).join(" ")}
          </p>
        )}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      <h2 className="font-display mt-6 text-xl font-semibold text-white sm:text-2xl">{q.question}</h2>

      <div className="mt-6 grid gap-3">
        {q.type === "mcq" &&
          q.options.map((option, i) => (
            <ChoiceButton key={i} label={option} selected={picked === i} locked={checked}
              state={checked ? (i === q.answer ? "right" : picked === i ? "wrong" : "idle") : "idle"}
              onClick={() => setPicked(i)} />
          ))}
        {q.type === "truefalse" &&
          [true, false].map((value) => (
            <ChoiceButton key={String(value)} label={value ? "True" : "False"} selected={picked === value} locked={checked}
              state={checked ? (value === q.answer ? "right" : picked === value ? "wrong" : "idle") : "idle"}
              onClick={() => setPicked(value)} />
          ))}
        {q.type === "fill" && (
          <input
            type="text"
            value={fillText}
            maxLength={60}
            disabled={checked}
            onChange={(e) => setFillText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !checked) check(); }}
            aria-label="Your answer"
            placeholder="Type your answer"
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
          />
        )}
      </div>

      <div aria-live="polite" className="mt-6 min-h-[4rem]">
        {checked && last && (
          <div className={`rounded-2xl border p-4 ${last.correct ? "border-emerald-400/40 bg-emerald-400/10" : "border-rose-400/40 bg-rose-400/10"}`}>
            <p className={`font-semibold ${last.correct ? "text-emerald-300" : "text-rose-300"}`}>
              {last.correct ? `Correct! +${XP_PER_CORRECT * cfg.xpMultiplier} XP` : `Not quite. Answer: ${correctAnswerText(q)}`}
            </p>
            <p className="mt-1 text-sm text-slate-300">{q.explanation}</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        {!checked ? (
          <button type="button" onClick={check} className={primary}
            disabled={q.type === "fill" ? fillText.trim() === "" : picked === null}>
            Check answer
          </button>
        ) : (
          <button type="button" onClick={next} className={primary}>
            {(hasHearts && hearts <= 0) || index + 1 >= questions.length ? "See results" : "Next question"}
          </button>
        )}
      </div>
    </div>
  );
}

export function ChoiceButton({
  label, selected, locked, state, onClick,
}: {
  label: string;
  selected: boolean;
  locked: boolean;
  state: "idle" | "right" | "wrong";
  onClick: () => void;
}) {
  const colour =
    state === "right" ? "border-emerald-400 bg-emerald-400/15 text-emerald-100"
    : state === "wrong" ? "border-rose-400 bg-rose-400/15 text-rose-100"
    : selected ? "border-cyan-300 bg-cyan-300/15 text-white"
    : "border-white/15 text-slate-200 hover:bg-white/10";
  return (
    <button type="button" onClick={onClick} disabled={locked} aria-pressed={selected}
      className={`rounded-2xl border px-4 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${colour}`}>
      {label}
    </button>
  );
}
