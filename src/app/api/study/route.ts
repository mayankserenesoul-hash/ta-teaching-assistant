import { NextResponse } from "next/server";
import { z } from "zod";
import { generateText } from "@/lib/ai";
import { rateLimit } from "@/lib/ai/rateLimit";
import { AIError, FRIENDLY_AI_MESSAGE } from "@/lib/ai/types";
import { logger } from "@/lib/logger";
import { parseFlashcards, parseMatch, parseRevision } from "@/lib/study/schema";
import { buildStudyPrompt } from "@/lib/study/prompt";

const bodySchema = z.object({
  kind: z.enum(["revision", "flashcards", "match"]),
  classNum: z.number().int().min(1).max(12),
  subjectName: z.string().trim().min(1).max(100),
  topic: z.string().trim().min(1).max(200),
  language: z.enum(["en", "hi", "sa"]).default("en"),
});

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(ip);
  if (!limit.ok) {
    return fail(`Please wait ${limit.retryAfter} seconds and try again.`, 429);
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return fail("TA didn't understand that request. Please try again.", 400);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return fail("TA didn't understand that request. Please try again.", 400);
  }
  const ctx = parsed.data;

  logger.info("study.request", {
    kind: ctx.kind,
    classNum: ctx.classNum,
    subject: ctx.subjectName,
  });

  // The AI sometimes returns broken JSON. Try up to two times.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await generateText({
        system: buildStudyPrompt(ctx),
        messages: [{ role: "user", content: "Create it now." }],
        maxOutputTokens: 4096,
        temperature: attempt === 1 ? 0.4 : 0.2,
      });
      if (ctx.kind === "revision") {
        const revision = parseRevision(result.text);
        if (revision) {
          return NextResponse.json({ ok: true, kind: "revision", revision, source: "live-ai" });
        }
      } else if (ctx.kind === "match") {
        const game = parseMatch(result.text);
        if (game) {
          return NextResponse.json({ ok: true, kind: "match", pairs: game.pairs, source: "live-ai" });
        }
      } else {
        const deck = parseFlashcards(result.text);
        if (deck) {
          return NextResponse.json({ ok: true, kind: "flashcards", cards: deck.cards, source: "live-ai" });
        }
      }
      logger.warn("study.invalid_json", { kind: ctx.kind, attempt });
    } catch (err) {
      const code = err instanceof AIError ? err.code : "provider_error";
      if (code === "disabled") {
        return fail("TA's AI helper is switched off for now. Please try again later.", 503);
      }
      if (code === "blocked") {
        return fail("TA can't make that for this topic. Try another topic.", 422);
      }
      return fail(FRIENDLY_AI_MESSAGE, code === "rate_limited" ? 429 : 502);
    }
  }
  return fail(FRIENDLY_AI_MESSAGE, 502);
}
