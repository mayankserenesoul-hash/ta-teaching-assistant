import { NextResponse } from "next/server";
import { authFail } from "@/lib/auth/guard";
import { destroySession } from "@/lib/auth/session";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return authFail("That request was not allowed.", 403);
  }
  try {
    await destroySession();
  } catch {
    // The cookie is already cleared. The old session row simply expires on its own.
  }
  return NextResponse.json({ ok: true });
}
