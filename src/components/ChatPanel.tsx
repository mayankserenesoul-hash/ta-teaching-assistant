"use client";

import { useEffect, useRef, useState } from "react";
import ListenButton from "@/components/ListenButton";
import type { ChatMode } from "@/lib/ai/prompts";

export interface ChatContext {
  classNum: number;
  subjectName: string;
  topic?: string;
  language: "en" | "hi" | "sa";
  mode: ChatMode;
}

interface UiMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

type AskResponse =
  | { ok: true; answer: string; source: "live-ai"; provider: string }
  | { ok: false; message: string };

const FRIENDLY = "TA couldn't generate that right now. Please try again.";

export default function ChatPanel({
  context,
  suggestions = [],
  startPrompt,
  startLabel = "Start",
  emptyTitle = "Ask me anything",
  emptyText = "Type a question below, or tap a suggestion.",
}: {
  context: ChatContext;
  suggestions?: string[];
  startPrompt?: string;
  startLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
}) {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, error]);

  async function request(history: UiMessage[]) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...context,
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = (await res.json().catch(() => null)) as AskResponse | null;

      if (!res.ok || !data || !data.ok) {
        setError(data && !data.ok ? data.message : FRIENDLY);
        return;
      }
      setMessages((m) => [
        ...m,
        { id: nextId.current++, role: "assistant", content: data.answer },
      ]);
    } catch {
      setError("TA couldn't connect. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: UiMessage[] = [
      ...messages,
      { id: nextId.current++, role: "user", content },
    ];
    setMessages(next);
    setInput("");
    void request(next);
  }

  function retry() {
    if (!loading) void request(messages);
  }

  function reset() {
    setMessages([]);
    setError("");
    setInput("");
  }

  const empty = messages.length === 0 && !loading;

  return (
    <div className="glass flex flex-col rounded-3xl">
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation with TA"
        tabIndex={0}
        className="h-[440px] space-y-4 overflow-y-auto p-5"
      >
        {empty && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span
              className="font-display flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 text-xl font-bold text-slate-950"
              aria-hidden="true"
            >
              TA
            </span>
            <h2 className="font-display mt-4 text-xl font-semibold text-white">
              {emptyTitle}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-400">{emptyText}</p>

            {startPrompt && (
              <button
                type="button"
                onClick={() => send(startPrompt)}
                className="btn-primary mt-5 rounded-xl px-6 py-3"
              >
                {startLabel}
              </button>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-3 text-sm text-slate-950">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <span
                className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 text-xs font-bold text-slate-950"
                aria-hidden="true"
              >
                TA
              </span>
              <div className="max-w-[85%]">
                <div className="glass whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed text-slate-100">
                  {m.content}
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <p className="text-[11px] text-slate-500">Live AI answer</p>
                  <ListenButton
                    text={m.content}
                    language={context.language}
                    auto={m.id === messages[messages.length - 1].id}
                  />
                </div>
              </div>
            </div>
          ),
        )}

        {loading && (
          <p className="text-sm text-slate-400" role="status">
            TA is thinking…
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200"
          >
            <p>{error}</p>
            {messages.length > 0 && messages[messages.length - 1].role === "user" && (
              <button
                type="button"
                onClick={retry}
                className="mt-2 font-semibold text-white underline"
              >
                Try again
              </button>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="border-t border-white/10 p-4"
      >
        <label htmlFor="chat-input" className="sr-only">
          Type your question for TA
        </label>
        <div className="flex gap-3">
          <textarea
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={2}
            maxLength={1000}
            placeholder="Type your question… (Enter to send, Shift+Enter for a new line)"
            className="flex-1 resize-none rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length === 0}
            className="btn-primary self-end rounded-xl px-5 py-3 disabled:opacity-50"
          >
            Send
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            TA can make mistakes. Check important facts with your teacher or
            textbook, and never share personal details.
          </p>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={reset}
              disabled={loading}
              className="shrink-0 text-slate-300 hover:text-white disabled:opacity-50"
            >
              New chat
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
