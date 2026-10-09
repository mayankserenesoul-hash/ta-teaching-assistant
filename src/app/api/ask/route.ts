import { NextResponse } from "next/server";
import { z } from "zod";
import { generateText } from "@/lib/ai";
import { buildSystemPrompt, CHAT_MODES } from "@/lib/ai/prompts";
import { rateLimit } from "@/lib/ai/rateLimit";
import { AIError, FRIENDLY_AI_MESSAGE } from "@/lib/ai/types";
import { logger } from "@/lib/logger";

const bodySchema = z.object({
  classNum: z.number().int().min(1).max(12),
  subjectName: z.string().trim().max(100).default(""),
  topic: z.string().trim().max(200).optional(),
  language: z.enum(["en", "hi", "sa"]).default("en"),
  mode: z.enum(CHAT_MODES).default("ask"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1)
    .max(30),
});

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(ip);
  if (!limit.ok) {
    return fail(
      `You're asking very fast! Please wait ${limit.retryAfter} seconds and try again.`,
      429,
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return fail("TA didn't understand that request. Please try again.", 400);
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    logger.warn("ask.invalid_request", {
      fields: parsed.error.issues.map((i) => i.path.join(".")),
    });
    return fail("TA didn't understand that request. Please try again.", 400);
  }

  const { messages, ...ctx } = parsed.data;

  // Keep only the latest messages; the AI needs the conversation to start with the student.
  let recent = messages.slice(-10);
  while (recent.length > 0 && recent[0].role !== "user") {
    recent = recent.slice(1);
  }
  if (recent.length === 0 || recent[recent.length - 1].role !== "user") {
    return fail("TA didn't understand that request. Please try again.", 400);
  }

  // Log facts about the request, never the student's own words.
  logger.info("ask.request", {
    classNum: ctx.classNum,
    subject: ctx.subjectName,
    mode: ctx.mode,
    messageCount: recent.length,
  });

  try {
    const result = await generateText({
      system: buildSystemPrompt({
        classNum: ctx.classNum,
        subjectName: ctx.subjectName,
        topic: ctx.topic || undefined,
        language: ctx.language,
        mode: ctx.mode,
      }),
      messages: recent,
      maxOutputTokens: 2048,
      temperature: 0.6,
    });

    return NextResponse.json({
      ok: true,
      answer: result.text,
      source: "live-ai",
      provider: result.provider,
    });
  } catch (err) {
    const code = err instanceof AIError ? err.code : "provider_error";
    if (code === "disabled") {
      return fail("TA's AI helper is switched off for now. Please try again later.", 503);
    }
    if (code === "blocked") {
      return fail(
        "TA can't help with that one. Try asking about your lesson.",
        422,
      );
    }
    // Students always get the same friendly text. Details are in the terminal log.
    return fail(FRIENDLY_AI_MESSAGE, code === "rate_limited" ? 429 : 502);
  }
}
