import { z } from "zod";

const text = (max: number) => z.string().trim().min(2).max(max);

export const revisionSchema = z.object({
  summary: text(500),
  keyPoints: z.array(text(300)).min(3).max(8),
  definitions: z
    .array(z.object({ term: text(80), meaning: text(300) }))
    .max(8)
    .default([]),
  formulas: z
    .array(z.object({ name: text(80), formula: text(120), meaning: text(250) }))
    .max(6)
    .default([]),
  examples: z
    .array(z.object({ title: text(100), text: text(500) }))
    .min(1)
    .max(4),
  remember: z.array(text(200)).max(4).default([]),
});

export const flashcardsSchema = z.object({
  cards: z
    .array(z.object({ front: text(200), back: text(300) }))
    .min(6)
    .max(15),
});

export const matchSchema = z.object({
  pairs: z
    .array(z.object({ term: text(60), match: text(120) }))
    .min(5)
    .max(8),
});

export type Revision = z.infer<typeof revisionSchema>;
export type MatchPairs = z.infer<typeof matchSchema>;
export type Flashcards = z.infer<typeof flashcardsSchema>;

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export function parseRevision(text: string): Revision | null {
  const parsed = revisionSchema.safeParse(extractJson(text));
  return parsed.success ? parsed.data : null;
}

export function parseFlashcards(text: string): Flashcards | null {
  const parsed = flashcardsSchema.safeParse(extractJson(text));
  return parsed.success ? parsed.data : null;
}

export function parseMatch(text: string): MatchPairs | null {
  const parsed = matchSchema.safeParse(extractJson(text));
  if (!parsed.success) return null;
  // Every term and every match must be different, or the game is unfair.
  const terms = new Set(parsed.data.pairs.map((p) => p.term.toLowerCase()));
  const matches = new Set(parsed.data.pairs.map((p) => p.match.toLowerCase()));
  const n = parsed.data.pairs.length;
  return terms.size === n && matches.size === n ? parsed.data : null;
}
