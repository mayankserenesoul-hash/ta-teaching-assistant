import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/admin/auth";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(request: Request) {
  const blocked = await adminApiGuard(request);
  if (blocked) return blocked;
  const sql = getSql();
  if (!sql) return NextResponse.json({ ok: false, message: "No database." }, { status: 503 });

  // Search by nickname. The characters % and _ are escaped so they are treated as plain text.
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 40);
  const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  try {
    const rows = await sql`
      select u.id, u.nickname, u.hidden, u.created_at,
        coalesce(p.xp, 0)::int as xp, coalesce(p.activities, 0)::int as activities
      from users u left join progress p on p.user_id = u.id
      where u.nickname_lower like ${pattern}
      order by u.created_at desc
      limit 50`;
    const users = rows.map((r) => ({
      id: String(r.id),
      nickname: String(r.nickname),
      hidden: Boolean(r.hidden),
      xp: Number(r.xp),
      activities: Number(r.activities),
      createdAt: new Date(r.created_at as string).toISOString(),
    }));
    return NextResponse.json({ ok: true, users }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    logger.error("admin.users_failed", { message: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ ok: false, message: "Couldn't load students. Did you run the 11a database step?" }, { status: 500 });
  }
}
