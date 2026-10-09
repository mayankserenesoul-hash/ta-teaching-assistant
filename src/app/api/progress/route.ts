import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/ai/rateLimit";
import { getCurrentUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";
import { applyActivity } from "@/lib/progress/model";
import { DAILY_XP_CAP, dayIsPlausible, maxXpFor } from "@/lib/progress/rows";
import { loadServerProgress, saveServerProgress } from "@/lib/progress/server";

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not logged in.", 401);
    return NextResponse.json({ ok: true, progress: await loadServerProgress(user.id) }, { headers: noStore });
  } catch (err) {
    logger.error("progress.load_failed", { message: err instanceof Error ? err.message : "unknown" });
    return fail("Couldn't load your progress.", 500);
  }
}

const bodySchema = z.object({
  xp: z.number().int().min(0).max(150),
  mode: z.string().trim().min(1).max(20),
  classNum: z.number().int().min(1).max(12).optional(),
  subject: z.string().trim().max(60).optional(),
  topic: z.string().trim().max(200).optional(),
  day: z.string(),
});

/** Called when a student finishes an activity. The server works out the new totals itself. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("That request was not allowed.", 403);

  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not logged in.", 401);

    // One finished activity every 5 seconds is plenty for a real student.
    const limit = rateLimit(`activity:${user.id}`, 1, 5000);
    if (!limit.ok) return fail("That was quick! Please wait a moment.", 429);

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return fail("Bad request.", 400);
    }
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) return fail("Bad request.", 400);
    const body = parsed.data;
    if (!dayIsPlausible(body.day, new Date())) return fail("Bad request.", 400);

    const sql = getSql();
    if (!sql) return fail("Accounts aren't available right now.", 503);

    // Limits that stop one browser from claiming silly amounts of XP.
    let xp = Math.min(body.xp, maxXpFor(body.mode));
    const used = await sql`
      select coalesce(sum(xp), 0)::int as total from activity_log
      where user_id = ${user.id} and created_at > now() - interval '24 hours'`;
    const usedToday = Number((used[0] as { total: number } | undefined)?.total ?? 0);
    xp = Math.max(0, Math.min(xp, DAILY_XP_CAP - usedToday));

    const before = await loadServerProgress(user.id);
    const { next } = applyActivity(before, xp, new Date(`${body.day}T12:00:00`));
    await saveServerProgress(user.id, next);
    await sql`
      insert into activity_log (user_id, mode, class_num, subject, topic, xp)
      values (${user.id}, ${body.mode}, ${body.classNum ?? null}, ${body.subject ?? null}, ${body.topic ?? null}, ${xp})`;

    return NextResponse.json({ ok: true, progress: next }, { headers: noStore });
  } catch (err) {
    logger.error("progress.save_failed", { message: err instanceof Error ? err.message : "unknown" });
    return fail("Couldn't save your progress.", 500);
  }
}
