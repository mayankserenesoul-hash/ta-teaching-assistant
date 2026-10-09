import { NextResponse } from "next/server";
import { z } from "zod";
import { generateText } from "@/lib/ai";
import { rateLimit } from "@/lib/ai/rateLimit";
import { AIError, FRIENDLY_AI_MESSAGE } from "@/lib/ai/types";
import { logger } from "@/lib/logger";
import { buildQuizPrompt } from "@/lib/quiz/prompt";
import { parseQuizText } from "@/lib/quiz/schema";

const bodySchema = z.object({
  classNum: z.number().int().min(1).max(12),
  subjectName: z.string().trim().min(1).max(100),
  topic: z.string().trim().min(1).max(200),
  language: z.enum(["en", "hi", "sa"]).default("en"),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  count: z.number().int().min(3).max(10).default(5),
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

  logger.info("quiz.request", {
    classNum: ctx.classNum,
    subject: ctx.subjectName,
    difficulty: ctx.difficulty,
    count: ctx.count,
  });

  // The AI sometimes returns broken JSON. Try up to two times before giving up.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await generateText({
        system: buildQuizPrompt(ctx),
        messages: [{ role: "user", content: "Write the quiz now." }],
        maxOutputTokens: 4096,
        temperature: attempt === 1 ? 0.5 : 0.3,
      });
      const questions = parseQuizText(result.text);
      if (questions) {
        return NextResponse.json({
          ok: true,
          questions: questions.slice(0, ctx.count),
          source: "live-ai",
          provider: result.provider,
        });
      }
      logger.warn("quiz.invalid_json", { attempt });
    } catch (err) {
      const code = err instanceof AIError ? err.code : "provider_error";
      if (code === "disabled") {
        return fail("TA's AI helper is switched off for now. Please try again later.", 503);
      }
      if (code === "blocked") {
        return fail("TA can't make a quiz for that topic. Try another topic.", 422);
      }
      return fail(FRIENDLY_AI_MESSAGE, code === "rate_limited" ? 429 : 502);
    }
  }
  return fail(FRIENDLY_AI_MESSAGE, 502);
}
