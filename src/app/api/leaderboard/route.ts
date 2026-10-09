import { NextResponse } from "next/server";
import { getFlags } from "@/lib/admin/flags";
import { getCurrentUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db";
import { logger } from "@/lib/logger";
import { levelFromXp } from "@/lib/progress/model";

// Shows only nickname, level and XP. Never anything else about a student.
// Students hidden by an admin are left out.
export async function GET() {
  const sql = getSql();
  if (!sql) return NextResponse.json({ ok: true, accounts: false, top: [], me: null });
  if (!(await getFlags()).leaderboard) {
    return NextResponse.json({ ok: true, accounts: true, paused: true, top: [], me: null });
  }
  try {
    const rows = await sql`
      select u.nickname, p.xp
      from progress p join users u on u.id = p.user_id
      where p.xp > 0 and not u.hidden
      order by p.xp desc, p.updated_at asc
      limit 20`;
    const top = rows.map((r, i) => ({
      rank: i + 1,
      nickname: String(r.nickname),
      xp: Number(r.xp),
      level: levelFromXp(Number(r.xp)),
    }));

    let me: { rank: number; xp: number; nickname: string } | null = null;
    const user = await getCurrentUser();
    if (user) {
      const mine = await sql`
        select p.xp,
          (select count(*)::int + 1 from progress q join users qu on qu.id = q.user_id
            where q.xp > p.xp and not qu.hidden) as rank
        from progress p join users u on u.id = p.user_id
        where p.user_id = ${user.id} and not u.hidden`;
      const row = mine[0] as { xp: number; rank: number } | undefined;
      if (row && Number(row.xp) > 0) {
        me = { rank: Number(row.rank), xp: Number(row.xp), nickname: user.nickname };
      }
    }
    return NextResponse.json(
      { ok: true, accounts: true, top, me },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    logger.error("leaderboard.failed", { message: err instanceof Error ? err.message : "unknown" });
    return NextResponse.json({ ok: false, accounts: true, top: [], me: null }, { status: 500 });
  }
}
