"use client";

import { useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import { getBand, getSubjects } from "@/lib/curriculum/data";
import type { Stream } from "@/lib/curriculum/types";

const CLASSES = Array.from({ length: 12 }, (_, i) => i + 1);

const STREAM_CHOICES: { id: Stream; label: string }[] = [
  { id: "science", label: "Science" },
  { id: "commerce", label: "Commerce" },
  { id: "arts", label: "Arts / Humanities" },
];

const FIELD =
  "w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-white";

export default function AskTA() {
  const [classNum, setClassNum] = useState(9);
  const [stream, setStream] = useState<Stream>("science");
  const [subjectId, setSubjectId] = useState("");
  const [topic, setTopic] = useState("");

  const isSenior = getBand(classNum) === "senior";
  const subjects = getSubjects(classNum, isSenior ? stream : undefined) ?? [];
  const subject = subjects.find((s) => s.id === subjectId);
  const cleanTopic = topic.trim() || undefined;

  const suggestions = cleanTopic
    ? [
        `Explain ${cleanTopic} like I'm 10 years old.`,
        `Give me a real-life example of ${cleanTopic}.`,
        `What are the key points of ${cleanTopic}?`,
        `What mistakes do students often make in ${cleanTopic}?`,
      ]
    : [
        "How should I study for my exams?",
        "What are the most important things to learn in my class?",
        "Explain something interesting from my subject.",
      ];

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="glass h-fit space-y-5 rounded-3xl p-6">
        <div>
          <label
            htmlFor="ask-class"
            className="mb-1.5 block text-sm font-semibold text-slate-300"
          >
            Your class
          </label>
          <select
            id="ask-class"
            value={classNum}
            onChange={(e) => {
              setClassNum(Number(e.target.value));
              setSubjectId("");
            }}
            className={FIELD}
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>
                Class {c}
              </option>
            ))}
          </select>
        </div>

        {isSenior && (
          <div>
            <label
              htmlFor="ask-stream"
              className="mb-1.5 block text-sm font-semibold text-slate-300"
            >
              Your stream
            </label>
            <select
              id="ask-stream"
              value={stream}
              onChange={(e) => {
                setStream(e.target.value as Stream);
                setSubjectId("");
              }}
              className={FIELD}
            >
              {STREAM_CHOICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="ask-subject"
            className="mb-1.5 block text-sm font-semibold text-slate-300"
          >
            Subject (optional)
          </label>
          <select
            id="ask-subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className={FIELD}
          >
            <option value="">Not sure / any subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ask-topic"
            className="mb-1.5 block text-sm font-semibold text-slate-300"
          >
            Topic (optional)
          </label>
          <input
            id="ask-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={200}
            placeholder="e.g. Newton's Third Law"
            className={`${FIELD} placeholder:text-slate-500`}
          />
        </div>

        <p className="rounded-xl bg-white/5 p-3 text-xs text-slate-400">
          TA will answer for{" "}
          <strong className="text-slate-200">Class {classNum}</strong>
          {subject ? (
            <>
              {" "}
              · <strong className="text-slate-200">{subject.name}</strong>
            </>
          ) : null}
          {cleanTopic ? (
            <>
              {" "}
              · <strong className="text-slate-200">{cleanTopic}</strong>
            </>
          ) : null}
          .
        </p>
      </div>

      <ChatPanel
        key={`${classNum}-${isSenior ? stream : "none"}-${subjectId}`}
        context={{
          classNum,
          subjectName: subject?.name ?? "",
          topic: cleanTopic,
          language: subject?.language ?? "en",
          mode: "ask",
        }}
        suggestions={suggestions}
        emptyTitle="Ask TA"
        emptyText="Tell TA what you don't understand. Try: “Explain it like I'm 10 years old.”"
      />
    </div>
  );
}
