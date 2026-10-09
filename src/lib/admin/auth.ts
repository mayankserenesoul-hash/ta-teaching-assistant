import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// The admin area has its own password, kept in the ADMIN_PASSWORD secret (never in the code).
// If it is missing or too short, the admin area stays locked for everyone.

const COOKIE = "ta_admin";
const HOURS = 2;

function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 12 ? password : null;
}

export function adminConfigured(): boolean {
  return adminPassword() !== null;
}

function sha(text: string): Buffer {
  return createHash("sha256").update(text).digest();
}

/** Compares in constant time so timing can't reveal the password. */
export function checkAdminPassword(input: string): boolean {
  const real = adminPassword();
  if (!real) return false;
  return timingSafeEqual(sha(input), sha(real));
}

function sign(expires: number, password: string): string {
  const key = sha(`ta-admin-key|${password}`);
  return createHmac("sha256", key).update(`admin|${expires}`).digest("base64url");
}

/** Gives the browser a signed, short-lived cookie. Changing ADMIN_PASSWORD logs every admin out. */
export async function createAdminSession(): Promise<void> {
  const password = adminPassword();
  if (!password) throw new Error("Admin is not configured");
  const expires = Date.now() + HOURS * 60 * 60 * 1000;
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, password)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 60 * 60,
  });
}

export async function isAdmin(): Promise<boolean> {
  const password = adminPassword();
  if (!password) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expiresText, signature] = value.split(".");
  const expires = Number(expiresText);
  if (!signature || !Number.isFinite(expires) || expires < Date.now()) return false;
  const expected = Buffer.from(sign(expires, password));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function destroyAdminSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

/** Every admin API starts with this. Returns an error response to send, or null if the admin may continue. */
export async function adminApiGuard(request: Request): Promise<NextResponse | null> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("That request was not allowed.", 403);
  if (!(await isAdmin())) return fail("Please log in as admin.", 401);
  return null;
}
