import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { logger } from "@/lib/logger";
import { parseProgress } from "@/lib/progress/model";
import { sanitizeImport } from "@/lib/progress/rows";
import { loadServerProgress, saveServerProgress } from "@/lib/progress/server";

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

/** Copies a guest's progress into a brand-new account. Works only while the account has no progress yet. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("That request was not allowed.", 403);

  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not logged in.", 401);

    const existing = await loadServerProgress(user.id);
    if (existing.quizzesDone > 0) {
      return NextResponse.json({ ok: true, imported: false, progress: existing });
    }

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return fail("Bad request.", 400);
    }
    const raw = (json as { progress?: unknown } | null)?.progress;
    const progress = sanitizeImport(parseProgress(raw));
    await saveServerProgress(user.id, progress);
    return NextResponse.json({ ok: true, imported: true, progress });
  } catch (err) {
    logger.error("progress.import_failed", { message: err instanceof Error ? err.message : "unknown" });
    return fail("Couldn't copy your progress.", 500);
  }
}
