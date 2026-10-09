import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const sql = getSql();
    if (!user || !sql) return NextResponse.json({ ok: true, items: [] });
    const rows = await sql`
      select mode, class_num, subject, topic, xp, created_at
      from activity_log where user_id = ${user.id}
      order by created_at desc limit 15`;
    const items = rows.map((r) => ({
      mode: String(r.mode),
      classNum: r.class_num === null ? null : Number(r.class_num),
      subject: r.subject === null ? null : String(r.subject),
      topic: r.topic === null ? null : String(r.topic),
      xp: Number(r.xp),
      at: new Date(r.created_at as string).toISOString(),
    }));
    return NextResponse.json({ ok: true, items }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    logger.error("history.failed", { message: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ ok: false, items: [] }, { status: 500 });
  }
}
