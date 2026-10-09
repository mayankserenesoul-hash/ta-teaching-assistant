import { z } from "zod";

const base = {
  question: z.string().trim().min(5).max(400),
  explanation: z.string().trim().min(5).max(500),
  concept: z.string().trim().min(2).max(80),
};

const mcq = z.object({
  ...base,
  type: z.literal("mcq"),
  options: z.array(z.string().trim().min(1).max(200)).length(4),
  answer: z.number().int().min(0).max(3),
});

const trueFalse = z.object({
  ...base,
  type: z.literal("truefalse"),
  answer: z.boolean(),
});

const fill = z.object({
  ...base,
  type: z.literal("fill"),
  answer: z.string().trim().min(1).max(60),
  alternatives: z.array(z.string().trim().min(1).max(60)).max(5).default([]),
});

export const questionSchema = z.discriminatedUnion("type", [mcq, trueFalse, fill]);
export const quizSchema = z.object({
  questions: z.array(questionSchema).min(3).max(10),
});

export type Question = z.infer<typeof questionSchema>;
export type Difficulty = "easy" | "medium" | "hard";
export type Response = number | boolean | string;

/** Turn the AI's raw text into checked questions, or null if anything is wrong. */
export function parseQuizText(text: string): Question[] | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;

  let raw: unknown;
  try {
    raw = JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }

  const parsed = quizSchema.safeParse(raw);
  if (!parsed.success) return null;

  // Drop any multiple-choice question that repeats an option (it would be unfair).
  const questions = parsed.data.questions.filter(
    (q) =>
      q.type !== "mcq" ||
      new Set(q.options.map((o) => o.toLowerCase())).size === q.options.length,
  );
  return questions.length >= 3 ? questions : null;
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFC")
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(question: Question, response: Response): boolean {
  switch (question.type) {
    case "mcq":
      return response === question.answer;
    case "truefalse":
      return response === question.answer;
    case "fill": {
      if (typeof response !== "string") return false;
      const given = normalise(response);
      if (!given) return false;
      return [question.answer, ...question.alternatives].some(
        (a) => normalise(a) === given,
      );
    }
  }
}

export function correctAnswerText(question: Question): string {
  switch (question.type) {
    case "mcq":
      return question.options[question.answer];
    case "truefalse":
      return question.answer ? "True" : "False";
    case "fill":
      return question.answer;
  }
}
