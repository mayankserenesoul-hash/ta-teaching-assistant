import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminApiGuard } from "@/lib/admin/auth";
import { getSql } from "@/lib/db";
import { recordEvent } from "@/lib/events";
import { logger } from "@/lib/logger";

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

const idSchema = z.string().uuid();
const bodySchema = z.object({ action: z.enum(["hide", "unhide", "reset", "rename", "delete"]) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;

  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Bad request.", 400);
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return fail("Bad request.", 400);
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) return fail("Bad request.", 400);

  const sql = getSql();
  if (!sql) return fail("No database.", 503);
  const userId = id.data;
  const { action } = body.data;

  try {
    const found = await sql`select id from users where id = ${userId} limit 1`;
    if (found.length === 0) return fail("That student no longer exists.", 404);

    if (action === "hide" || action === "unhide") {
      await sql`update users set hidden = ${action === "hide"} where id = ${userId}`;
    } else if (action === "reset") {
      await sql`delete from activity_log where user_id = ${userId}`;
      await sql`delete from progress where user_id = ${userId}`;
    } else if (action === "delete") {
      await sql`delete from users where id = ${userId}`;
    } else {
      // Rename: replace an unsuitable nickname with a neutral one like "Student4821".
      let renamed = false;
      for (let attempt = 0; attempt < 6 && !renamed; attempt++) {
        const name = `Student${randomInt(1000, 10000)}`;
        try {
          await sql`update users set nickname = ${name}, nickname_lower = ${name.toLowerCase()} where id = ${userId}`;
          renamed = true;
        } catch {
          // That name was taken. Try another number.
        }
      }
      if (!renamed) return fail("Couldn't find a free name. Try again.", 409);
    }

    logger.info("admin.user_action", { action });
    await recordEvent("info", "admin.user_action", { action, userId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.error("admin.user_action_failed", { action, message: err instanceof Error ? err.message : "unknown" });
    return fail("That didn't work. Please try again.", 500);
  }
}
