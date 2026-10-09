"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomTopic({ baseHref }: { baseHref: string }) {
  const router = useRouter();
  const [text, setText] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const topic = text.trim();
    if (topic.length < 2) return; // ignore empty input
    const joiner = baseHref.includes("?") ? "&" : "?";
    router.push(`${baseHref}${joiner}topic=${encodeURIComponent(topic)}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="custom-topic" className="sr-only">
        Type your own topic
      </label>
      <input
        id="custom-topic"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={200}
        placeholder={`e.g. "Explain Newton's Third Law" or "black holes"`}
        className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500"
      />
      <button type="submit" className="btn-primary rounded-xl px-6 py-3">
        Learn this
      </button>
    </form>
  );
}
