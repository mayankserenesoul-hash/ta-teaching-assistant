import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/ai/rateLimit";

export function authFail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

/**
 * Checks shared by the sign-up and log-in doors.
 * Returns an error response to send back, or null if everything is fine.
 */
export function guardAuthRequest(request: Request): NextResponse | null {
  // A browser always names the website a request came from. Refuse other websites.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return authFail("That request was not allowed.", 403);
  }
  // Slow down guessing: 10 tries per 10 minutes from one internet address.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`auth:${ip}`, 10, 10 * 60_000);
  if (!limit.ok) {
    const minutes = Math.ceil(limit.retryAfter / 60);
    return authFail(`Too many tries. Please wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`, 429);
  }
  return null;
}

export const NO_DATABASE_MESSAGE = "Accounts aren't available right now. You can keep learning as a guest.";
