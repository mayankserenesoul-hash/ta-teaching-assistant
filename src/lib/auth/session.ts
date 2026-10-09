import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getSql } from "@/lib/db";

const COOKIE = "ta_session";
const DAYS = 30;

export interface CurrentUser {
  id: string;
  nickname: string;
  classNum: number | null;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Logs the student in: saves a hidden random code in the database and a cookie in the browser. */
export async function createSession(userId: string): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Database not configured");
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 24 * 60 * 60 * 1000);
  await sql`insert into sessions (token_hash, user_id, expires_at) values (${hashToken(token)}, ${userId}, ${expires.toISOString()})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // JavaScript in the page can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const sql = getSql();
  if (!sql) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql`
    select u.id, u.nickname, u.class_num
    from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()
    limit 1`;
  const row = rows[0] as { id: string; nickname: string; class_num: number | null } | undefined;
  return row ? { id: row.id, nickname: row.nickname, classNum: row.class_num } : null;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  // Always clear the cookie, even if the database is unreachable.
  store.delete(COOKIE);
  const sql = getSql();
  if (token && sql) {
    await sql`delete from sessions where token_hash = ${hashToken(token)}`;
  }
}
