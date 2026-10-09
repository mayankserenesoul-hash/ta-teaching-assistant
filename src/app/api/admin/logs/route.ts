import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/admin/auth";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(request: Request) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;
  const sql = getSql();
  if (!sql) return NextResponse.json({ ok: false, message: "No database." }, { status: 503 });

  const level = new URL(request.url).searchParams.get("level");
  try {
    const rows =
      level === "info" || level === "warn" || level === "error"
        ? await sql`select id, created_at, level, event, details from app_events where level = ${level} order by created_at desc limit 100`
        : await sql`select id, created_at, level, event, details from app_events order by created_at desc limit 100`;
    const events = rows.map((r) => ({
      id: String(r.id),
      at: new Date(r.created_at as string).toISOString(),
      level: String(r.level),
      event: String(r.event),
      details: r.details ?? {},
    }));
    return NextResponse.json({ ok: true, events }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    logger.error("admin.logs_failed", { message: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ ok: false, message: "Couldn't load logs. Did you run the 11a database step?" }, { status: 500 });
  }
}

/** Deletes log lines older than 7 days. */
export async function DELETE(request: Request) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;
  const sql = getSql();
  if (!sql) return NextResponse.json({ ok: false, message: "No database." }, { status: 503 });
  try {
    const rows = await sql`delete from app_events where created_at < now() - interval '7 days' returning id`;
    return NextResponse.json({ ok: true, deleted: rows.length });
  } catch {
    return NextResponse.json({ ok: false, message: "Couldn't clear old logs." }, { status: 500 });
  }
}
