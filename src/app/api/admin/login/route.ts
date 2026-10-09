import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/ai/rateLimit";
import { adminConfigured, checkAdminPassword, createAdminSession } from "@/lib/admin/auth";
import { recordEvent } from "@/lib/events";
import { logger } from "@/lib/logger";

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

const bodySchema = z.object({ password: z.string().min(1).max(200) });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("That request was not allowed.", 403);

  // Only 5 tries per 10 minutes from one internet address.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`admin-login:${ip}`, 5, 10 * 60_000);
  if (!limit.ok) {
    const minutes = Math.ceil(limit.retryAfter / 60);
    return fail(`Too many tries. Please wait ${minutes} minute${minutes === 1 ? "" : "s"}.`, 429);
  }

  if (!adminConfigured()) return fail("Admin is not set up on this server.", 503);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return fail("Please type the admin password.", 400);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return fail("Please type the admin password.", 400);

  if (!checkAdminPassword(parsed.data.password)) {
    logger.warn("admin.login_failed");
    await recordEvent("warn", "admin.login_failed");
    return fail("Wrong admin password.", 401);
  }

  await createAdminSession();
  logger.info("admin.login");
  await recordEvent("info", "admin.login");
  return NextResponse.json({ ok: true });
}
