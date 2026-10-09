import { getSql } from "@/lib/db";
import type { Progress } from "./model";
import { rowToProgress } from "./rows";

export async function loadServerProgress(userId: string): Promise<Progress> {
  const sql = getSql();
  if (!sql) throw new Error("Database not configured");
  const rows = await sql`select
      xp, gems, activities, streak_current, streak_best, badges, today_xp, today_activities,
      to_char(last_day, 'YYYY-MM-DD') as last_day,
      to_char(today_date, 'YYYY-MM-DD') as today_date
    from progress where user_id = ${userId} limit 1`;
  return rowToProgress(rows[0]);
}

export async function saveServerProgress(userId: string, p: Progress): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Database not configured");
  await sql`
    insert into progress
      (user_id, xp, gems, activities, streak_current, streak_best, last_day, badges,
       today_date, today_xp, today_activities, updated_at)
    values
      (${userId}, ${p.xp}, ${p.gems}, ${p.quizzesDone}, ${p.streak.current}, ${p.streak.best},
       ${p.streak.lastDay || null}::date, ${p.badges}::text[],
       ${p.today.date || null}::date, ${p.today.xp}, ${p.today.activities}, now())
    on conflict (user_id) do update set
      xp = excluded.xp, gems = excluded.gems, activities = excluded.activities,
      streak_current = excluded.streak_current, streak_best = excluded.streak_best,
      last_day = excluded.last_day, badges = excluded.badges,
      today_date = excluded.today_date, today_xp = excluded.today_xp,
      today_activities = excluded.today_activities, updated_at = now()`;
}
