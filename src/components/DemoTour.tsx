"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import { DEMO_AI_SUGGESTIONS, DEMO_LESSON, DEMO_PATH, DEMO_QUIZ } from "@/lib/demo/content";
import { levelInfo } from "@/lib/progress/model";
import { playSound } from "@/lib/sound";

const STEPS = ["Welcome", "Choose", "Lesson", "Quiz", "Live AI", "Rewards"] as const;
const XP_PER_CORRECT = 10;
const XP_FINISH_BONUS = 10;

/** Clear labels so nobody is ever unsure what is real. */
function Tag({ kind }: { kind: "sample" | "live" }) {
  return kind === "sample" ? (
    <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
      SAMPLE · pre-written, not AI
    </span>
  ) : (
    <span className="rounded-full border border-emerald-300/50 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">
      LIVE AI · real answers
    </span>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function DemoTour() {
  const [step, setStep] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const finished = step === STEPS.length - 1;

  // Timer runs from "Start the tour" until the last step.
  useEffect(() => {
    if (startedAt === null || finished) return;
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [startedAt, finished]);

  function start() {
    setStartedAt(Date.now());
    setElapsed(0);
    setStep(1);
  }

  function restart() {
    setStep(0);
    setStartedAt(null);
    setElapsed(0);
    setScore(0);
    setQIndex(0);
    setPicked(null);
  }

  function choose(index: number) {
    if (picked !== null) return;
    setPicked(index);
    const right = index === DEMO_QUIZ[qIndex].correct;
    playSound(right ? "correct" : "wrong");
    if (right) setScore((s) => s + 1);
  }

  function nextQuestion() {
    if (qIndex + 1 < DEMO_QUIZ.length) {
      setQIndex(qIndex + 1);
      setPicked(null);
    } else {
      playSound("finish");
      setStep(4);
    }
  }

  const xp = score * XP_PER_CORRECT + (step >= 4 ? XP_FINISH_BONUS : 0);
  const info = levelInfo(xp);
  const question = DEMO_QUIZ[qIndex];

  return (
    <div className="mx-auto max-w-3xl">
      {/* Top bar: step names + timer */}
      <div className="flex items-center justify-between gap-3 text-sm text-slate-400">
        <p>
          Step {step + 1} of {STEPS.length}: <strong className="text-white">{STEPS[step]}</strong>
        </p>
        {startedAt !== null && (
          <p aria-label="Time spent in the demo">⏱ {formatTime(elapsed)}</p>
        )}
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label="Demo progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-cyan-400 to-violet-500 transition-all"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <section className="glass mt-6 rounded-3xl p-6 sm:p-8" aria-live="polite">
        {step === 0 && (
          <div>
            <h2 className="font-display text-3xl font-bold text-white">A 2-minute tour of TA</h2>
            <p className="mt-3 text-slate-300">
              See how a student learns with TA: choose a topic, read a short lesson, play a quiz, ask the AI,
              and earn rewards.
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex flex-wrap items-center gap-3">
                <Tag kind="sample" />
                <span className="text-slate-300">The lesson and quiz are written in advance so the demo is fast and always works.</span>
              </li>
              <li className="flex flex-wrap items-center gap-3">
                <Tag kind="live" />
                <span className="text-slate-300">The &ldquo;Ask TA&rdquo; step talks to the real AI. If the AI is offline you will see an honest message, never a fake answer.</span>
              </li>
            </ul>
            <p className="mt-4 text-sm text-slate-400">Demo XP is not saved and never changes your real progress.</p>
            <button type="button" onClick={start} className="btn-primary mt-6 rounded-xl px-8 py-3.5">
              Start the tour
            </button>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Pick what to learn</h2>
            <p className="mt-2 text-slate-300">
              In the real app you choose any class from 1 to 12, then a subject and a topic. For this tour we picked one for you:
            </p>
            <ol className="mt-5 flex flex-wrap items-center gap-2 text-white">
              <li className="rounded-full bg-white/10 px-4 py-2">Class {DEMO_PATH.classNum}</li>
              <li aria-hidden="true">→</li>
              <li className="rounded-full bg-white/10 px-4 py-2">{DEMO_PATH.subject}</li>
              <li aria-hidden="true">→</li>
              <li className="rounded-full bg-cyan-300/15 px-4 py-2 text-cyan-200">{DEMO_PATH.topic}</li>
            </ol>
            <p className="mt-4 text-sm text-slate-400">
              Then TA offers 12 ways to learn it: quizzes, stories, games, exams, flashcards and more.
            </p>
            <button type="button" onClick={() => setStep(2)} className="btn-primary mt-6 rounded-xl px-8 py-3">
              Open the lesson →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-white">{DEMO_LESSON.title}</h2>
              <Tag kind="sample" />
            </div>
            <div className="mt-4 space-y-3 text-slate-200">
              {DEMO_LESSON.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-4 rounded-2xl bg-white/5 px-4 py-3 text-center font-semibold text-cyan-200">
              {DEMO_LESSON.equation}
            </p>
            <button type="button" onClick={() => setStep(3)} className="btn-primary mt-6 rounded-xl px-8 py-3">
              Take the quick quiz →
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-white">
                Question {qIndex + 1} of {DEMO_QUIZ.length}
              </h2>
              <Tag kind="sample" />
            </div>
            <p className="mt-4 text-lg text-white">{question.prompt}</p>
            <ul className="mt-4 space-y-3">
              {question.options.map((option, i) => {
                const isRight = i === question.correct;
                const isPicked = picked === i;
                const style =
                  picked === null
                    ? "border-white/15 bg-white/5 hover:bg-white/10"
                    : isRight
                      ? "border-emerald-300/60 bg-emerald-300/15"
                      : isPicked
                        ? "border-rose-300/60 bg-rose-300/15"
                        : "border-white/10 opacity-60";
                return (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      disabled={picked !== null}
                      className={`w-full rounded-2xl border px-4 py-3 text-left text-white transition ${style}`}
                    >
                      {option}
                      {picked !== null && isRight && <span className="sr-only"> (correct answer)</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {picked !== null && (
              <div className="mt-4" role="status">
                <p className={picked === question.correct ? "font-semibold text-emerald-300" : "font-semibold text-rose-300"}>
                  {picked === question.correct ? `Correct! +${XP_PER_CORRECT} demo XP` : "Not quite."}
                </p>
                <p className="mt-1 text-slate-300">{question.explanation}</p>
                <button type="button" onClick={nextQuestion} className="btn-primary mt-4 rounded-xl px-8 py-3">
                  {qIndex + 1 < DEMO_QUIZ.length ? "Next question →" : "Finish quiz →"}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-white">Now ask TA anything</h2>
              <Tag kind="live" />
            </div>
            <p className="mt-2 text-sm text-slate-400">
              This is the real AI. It answers for a Class {DEMO_PATH.classNum} student studying {DEMO_PATH.topic}. Tap a suggestion or type your own question.
            </p>
            <div className="mt-4">
              <ChatPanel
                context={{
                  classNum: DEMO_PATH.classNum,
                  subjectName: DEMO_PATH.subject,
                  topic: DEMO_PATH.topic,
                  language: "en",
                  mode: "ask",
                }}
                suggestions={DEMO_AI_SUGGESTIONS}
                emptyTitle="Ask TA"
                emptyText="Try one of the suggestions below."
              />
            </div>
            <button type="button" onClick={() => setStep(5)} className="btn-ghost mt-6 rounded-xl px-8 py-3">
              Finish the tour →
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="text-center">
            <p className="text-5xl" aria-hidden="true">🎉</p>
            <h2 className="font-display mt-3 text-3xl font-bold text-white">Tour complete!</h2>
            <p className="mt-2 text-slate-300">
              You finished in <strong className="text-white">{formatTime(elapsed)}</strong> and scored {score}/{DEMO_QUIZ.length}.
            </p>
            <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/5 p-3">
                <p className="text-2xl" aria-hidden="true">⚡</p>
                <p className="font-display text-xl font-bold text-white">{xp}</p>
                <p className="text-xs text-slate-400">Demo XP</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3">
                <p className="text-2xl" aria-hidden="true">🏆</p>
                <p className="font-display text-xl font-bold text-white">Lv {info.level}</p>
                <p className="text-xs text-slate-400">{info.title}</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3">
                <p className="text-2xl" aria-hidden="true">🌱</p>
                <p className="font-display text-sm font-bold text-white">Quick Learner</p>
                <p className="text-xs text-slate-400">Demo badge</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">Demo rewards are for show. Your real progress is untouched.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/learn" className="btn-primary rounded-xl px-8 py-3">Start learning for real</Link>
              <Link href="/dashboard" className="btn-ghost rounded-xl px-8 py-3">See my dashboard</Link>
              <button type="button" onClick={restart} className="btn-ghost rounded-xl px-8 py-3">Replay the tour</button>
            </div>
          </div>
        )}
      </section>

      {step > 0 && step < STEPS.length - 1 && (
        <p className="mt-4 text-center text-xs text-slate-500">
          <button type="button" onClick={restart} className="underline hover:text-white">Restart the demo</button>
        </p>
      )}
    </div>
  );
}
