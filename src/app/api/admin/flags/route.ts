import { NextResponse } from "next/server";
import { z } from "zod";
import { adminApiGuard } from "@/lib/admin/auth";
import { getFlags, setFlags } from "@/lib/admin/flags";
import { recordEvent } from "@/lib/events";
import { logger } from "@/lib/logger";

const bodySchema = z.object({ ai: z.boolean(), signups: z.boolean(), leaderboard: z.boolean() });

export async function GET(request: Request) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;
  return NextResponse.json({ ok: true, flags: await getFlags() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Bad request." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Bad request." }, { status: 400 });
  try {
    await setFlags(parsed.data);
    logger.info("admin.flags_changed", parsed.data);
    await recordEvent("info", "admin.flags_changed", parsed.data);
    return NextResponse.json({ ok: true, flags: parsed.data });
  } catch (err) {
    logger.error("admin.flags_failed", { message: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ ok: false, message: "Couldn't save. Did you run the 11a database step?" }, { status: 500 });
  }
}
