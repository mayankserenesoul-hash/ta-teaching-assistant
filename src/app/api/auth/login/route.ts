import { NextResponse } from "next/server";
import { authFail, guardAuthRequest, NO_DATABASE_MESSAGE } from "@/lib/auth/guard";
import { burnTime, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/auth/validation";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

const WRONG = "Wrong nickname or password.";

export async function POST(request: Request) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;

  const sql = getSql();
  if (!sql) return authFail(NO_DATABASE_MESSAGE, 503);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return authFail("Please check what you typed.", 400);
  }
  const parsed = loginSchema.safeParse(json);
  if (!parsed.success) return authFail("Please type your nickname and password.", 400);
  const { nickname, password } = parsed.data;

  try {
    const key = nickname.replace(/\s+/g, " ").toLowerCase();
    const rows = await sql`
      select id, nickname, class_num, password_hash from users where nickname_lower = ${key} limit 1`;
    const row = rows[0] as
      | { id: string; nickname: string; class_num: number | null; password_hash: string }
      | undefined;

    if (!row) {
      await burnTime(password);
      return authFail(WRONG, 401);
    }
    if (!(await verifyPassword(password, row.password_hash))) {
      logger.warn("auth.login_wrong_password");
      return authFail(WRONG, 401);
    }

    await createSession(row.id);
    logger.info("auth.login");
    return NextResponse.json({
      ok: true,
      user: { id: row.id, nickname: row.nickname, classNum: row.class_num },
    });
  } catch (err) {
    logger.error("auth.login_failed", { message: err instanceof Error ? err.message : "unknown" });
    return authFail("We couldn't log you in right now. Please try again.", 500);
  }
}
