import { getSql } from "@/lib/db";

export interface AdminStats {
  database: "ok" | "missing" | "error";
  users: number;
  newUsers7d: number;
  hiddenUsers: number;
  activities24h: number;
  xp24h: number;
  totalXp: number;
}

export interface AiStatus {
  provider: string;
  model: string;
  keySet: boolean;
}

/** Facts about the AI setup. Never returns the key itself, only whether it exists. */
export function aiStatus(): AiStatus {
  return {
    provider: process.env.AI_PROVIDER || "gemini",
    model: process.env.GEMINI_MODEL || "(default)",
    keySet: Boolean(process.env.GEMINI_API_KEY),
  };
}

export async function loadStats(): Promise<AdminStats> {
  const empty: AdminStats = {
    database: "missing", users: 0, newUsers7d: 0, hiddenUsers: 0, activities24h: 0, xp24h: 0, totalXp: 0,
  };
  const sql = getSql();
  if (!sql) return empty;
  try {
    const users = await sql`
      select count(*)::int as total,
        count(*) filter (where created_at > now() - interval '7 days')::int as week,
        count(*) filter (where hidden)::int as hidden
      from users`;
    const recent = await sql`
      select count(*)::int as n, coalesce(sum(xp), 0)::int as xp
      from activity_log where created_at > now() - interval '24 hours'`;
    const total = await sql`select coalesce(sum(xp), 0)::int as xp from progress`;
    const u = users[0] as { total: number; week: number; hidden: number };
    const r = recent[0] as { n: number; xp: number };
    const t = total[0] as { xp: number };
    return {
      database: "ok",
      users: Number(u.total), newUsers7d: Number(u.week), hiddenUsers: Number(u.hidden),
      activities24h: Number(r.n), xp24h: Number(r.xp), totalXp: Number(t.xp),
    };
  } catch {
    return { ...empty, database: "error" };
  }
}
