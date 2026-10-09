"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { STUDY_LABEL, type StudyKind } from "@/lib/study/kinds";
import type { Revision } from "@/lib/study/schema";

interface Card {
  front: string;
  back: string;
}

interface Props {
  kind: StudyKind;
  classNum: number;
  subjectName: string;
  topic: string;
  language: "en" | "hi" | "sa";
  tutorHref: string;
  quizHref: string;
}

type Phase = "idle" | "loading" | "error" | "ready";

const button =
  "rounded-full px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${button} bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 hover:brightness-110`;
const secondary = `${button} border border-white/20 text-white hover:bg-white/10`;

export default function StudyPlayer(props: Props) {
  const { kind } = props;
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState<Revision | null>(null);
  const [cards, setCards] = useState<Card[]>([]);

  async function load() {
    setPhase("loading");
    setMessage("");
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          classNum: props.classNum,
          subjectName: props.subjectName,
          topic: props.topic,
          language: props.language,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        revision?: Revision;
        cards?: Card[];
      };
      if (!res.ok || !data.ok) {
        setMessage(data.message || "TA couldn't make that right now. Please try again.");
        setPhase("error");
        return;
      }
      if (kind === "revision" && data.revision) {
        setRevision(data.revision);
      } else if (kind === "flashcards" && data.cards?.length) {
        setCards(data.cards);
      } else {
        setMessage("TA couldn't make that right now. Please try again.");
        setPhase("error");
        return;
      }
      setPhase("ready");
    } catch {
      setMessage("Can't reach TA. Check your internet and try again.");
      setPhase("error");
    }
  }

  if (phase === "idle" || phase === "error") {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <p className="text-5xl" aria-hidden="true">{kind === "revision" ? "📖" : "🃏"}</p>
        <h2 className="font-display mt-4 text-2xl font-bold text-white">
          {STUDY_LABEL[kind]}: ready?
        </h2>
        <p className="mx-auto mt-2 max-w-md text-slate-400">
          {kind === "revision"
            ? "TA will write short revision notes: key points, definitions, formulas and examples."
            : "TA will make 10 flashcards. Flip each card, then say if you knew it."}
        </p>
        {phase === "error" && (
          <p role="alert" className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3 text-sm text-rose-200">
            {message}
          </p>
        )}
        <button type="button" onClick={load} className={`${primary} mt-8`}>
          {phase === "error" ? "Try again" : kind === "revision" ? "Make my notes" : "Make my flashcards"}
        </button>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="glass rounded-3xl p-10 text-center" role="status" aria-live="polite">
        <p className="animate-pulse text-5xl" aria-hidden="true">🤖</p>
        <p className="mt-4 text-slate-300">TA is preparing your {STUDY_LABEL[kind].toLowerCase()}…</p>
      </div>
    );
  }

  return kind === "revision" && revision ? (
    <RevisionNotes data={revision} {...props} onRedo={load} />
  ) : (
    <FlashcardDeck cards={cards} {...props} onRedo={load} />
  );
}

type ViewProps = Props & { onRedo: () => void };

function NextSteps({ tutorHref, quizHref, onRedo }: ViewProps) {
  return (
    <>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={quizHref} className={primary}>Quiz me on this</Link>
        <Link href={tutorHref} className={secondary}>Ask TA</Link>
        <button type="button" onClick={onRedo} className={secondary}>Make new ones</button>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">
        Written by live AI. AI can make mistakes, so check with your teacher if unsure.
      </p>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-3xl p-6">
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function RevisionNotes({ data, ...props }: { data: Revision } & ViewProps) {
  return (
    <div className="space-y-5">
      <Section title="In short">
        <p className="text-slate-200">{data.summary}</p>
      </Section>
      <Section title="Key points">
        <ul className="list-disc space-y-2 pl-5 text-slate-200">
          {data.keyPoints.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      </Section>
      {data.definitions.length > 0 && (
        <Section title="Definitions">
          <dl className="space-y-3">
            {data.definitions.map((d, i) => (
              <div key={i}>
                <dt className="font-semibold text-cyan-300">{d.term}</dt>
                <dd className="text-slate-300">{d.meaning}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {data.formulas.length > 0 && (
        <Section title="Formulas">
          <ul className="space-y-3">
            {data.formulas.map((f, i) => (
              <li key={i} className="rounded-2xl bg-white/5 p-3">
                <p className="font-semibold text-white">{f.name}</p>
                <p className="mt-1 font-mono text-amber-300">{f.formula}</p>
                <p className="mt-1 text-sm text-slate-300">{f.meaning}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="Examples">
        <ul className="space-y-3">
          {data.examples.map((e, i) => (
            <li key={i} className="rounded-2xl bg-white/5 p-3">
              <p className="font-semibold text-white">{e.title}</p>
              <p className="mt-1 text-slate-300">{e.text}</p>
            </li>
          ))}
        </ul>
      </Section>
      {data.remember.length > 0 && (
        <Section title="Remember">
          <ul className="list-disc space-y-2 pl-5 text-slate-200">
            {data.remember.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </Section>
      )}
      <NextSteps {...props} />
    </div>
  );
}

function FlashcardDeck({ cards, ...props }: { cards: Card[] } & ViewProps) {
  // "queue" holds the card numbers still to learn. "Still learning" cards go to the back.
  const [queue, setQueue] = useState<number[]>(() => cards.map((_, i) => i));
  const [flipped, setFlipped] = useState(false);
  const [retries, setRetries] = useState(0);

  if (queue.length === 0) {
    return (
      <div className="space-y-6">
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-5xl" aria-hidden="true">🎉</p>
          <h2 className="font-display mt-3 text-3xl font-bold text-white">Deck complete!</h2>
          <p className="mt-2 text-slate-300">
            You went through {cards.length} cards
            {retries > 0 ? ` and took another look ${retries} time${retries === 1 ? "" : "s"}.` : " and knew every one!"}
          </p>
        </div>
        <NextSteps {...props} />
      </div>
    );
  }

  const card = cards[queue[0]];
  const done = cards.length - new Set(queue).size;

  function answer(knewIt: boolean) {
    setFlipped(false);
    setQueue((q) => {
      const [first, ...rest] = q;
      return knewIt ? rest : [...rest, first];
    });
    if (!knewIt) setRetries((r) => r + 1);
  }

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <p>Learned {done} of {cards.length}</p>
        <p>{queue.length} left</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={cards.length}>
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${(done / cards.length) * 100}%` }} />
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Showing the answer. Press to show the question." : "Showing the question. Press to show the answer."}
        className="mt-6 flex min-h-[14rem] w-full flex-col items-center justify-center rounded-3xl border border-white/15 bg-white/5 p-6 text-center transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      >
        <span className="text-xs uppercase tracking-widest text-slate-400">
          {flipped ? "Answer" : "Question"}
        </span>
        <span className={`font-display mt-3 text-xl font-semibold sm:text-2xl ${flipped ? "text-emerald-300" : "text-white"}`}>
          {flipped ? card.back : card.front}
        </span>
        {!flipped && <span className="mt-4 text-sm text-slate-500">Tap to flip</span>}
      </button>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => answer(false)} disabled={!flipped} className={secondary}>Still learning</button>
        <button type="button" onClick={() => answer(true)} disabled={!flipped} className={primary}>I knew it</button>
      </div>
    </div>
  );
}
