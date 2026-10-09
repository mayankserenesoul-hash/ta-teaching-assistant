import { NextResponse } from "next/server";
import { authFail, guardAuthRequest, NO_DATABASE_MESSAGE } from "@/lib/auth/guard";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { firstMessage, signupSchema } from "@/lib/auth/validation";
import { getFlags } from "@/lib/admin/flags";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;

  const sql = getSql();
  if (!sql) return authFail(NO_DATABASE_MESSAGE, 503);
  if (!(await getFlags()).signups) {
    return authFail("New sign-ups are paused for now. Please try again later.", 403);
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return authFail("Please check what you typed.", 400);
  }
  const parsed = signupSchema.safeParse(json);
  if (!parsed.success) return authFail(firstMessage(parsed.error), 400);
  const { nickname, password, classNum } = parsed.data;

  try {
    const passwordHash = await hashPassword(password);
    const rows = await sql`
      insert into users (nickname, nickname_lower, password_hash, class_num)
      values (${nickname}, ${nickname.toLowerCase()}, ${passwordHash}, ${classNum ?? null})
      on conflict (nickname_lower) do nothing
      returning id`;
    const row = rows[0] as { id: string } | undefined;
    if (!row) return authFail("That nickname is already taken. Please pick another.", 409);

    await sql`insert into progress (user_id) values (${row.id})`;
    await createSession(row.id);
    logger.info("auth.signup", { classNum: classNum ?? null });
    return NextResponse.json({
      ok: true,
      user: { id: row.id, nickname, classNum: classNum ?? null },
    });
  } catch (err) {
    logger.error("auth.signup_failed", { message: err instanceof Error ? err.message : "unknown" });
    return authFail("We couldn't make your account right now. Please try again.", 500);
  }
}
