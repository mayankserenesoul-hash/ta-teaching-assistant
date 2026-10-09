import { NextResponse } from "next/server";
import { dbConfigured, getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

// A quick "is the database working?" check. Shows no secrets and no student data.
export async function GET() {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ ok: false, configured: false });
  }
  try {
    await sql`select count(*)::int as n from users`;
    await sql`select count(*)::int as n from sessions`;
    await sql`select count(*)::int as n from progress`;
    await sql`select count(*)::int as n from activity_log`;
    return NextResponse.json({ ok: true, configured: dbConfigured(), tables: true });
  } catch (err) {
    logger.error("db.health_failed", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ ok: false, configured: true, tables: false }, { status: 503 });
  }
}
