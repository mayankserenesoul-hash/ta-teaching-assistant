import { getSql } from "@/lib/db";

// Feature switches the admin can flip without touching code.
// Saved in the database, and remembered for 10 seconds so we don't ask the database on every request.
// If the database can't be reached, every feature stays ON so students are not locked out.

export interface Flags {
  ai: boolean;
  signups: boolean;
  leaderboard: boolean;
}

export const DEFAULT_FLAGS: Flags = { ai: true, signups: true, leaderboard: true };

const TTL_MS = 10_000;
let cache: { flags: Flags; at: number } | null = null;

export function parseFlags(raw: unknown): Flags {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    ai: typeof obj.ai === "boolean" ? obj.ai : true,
    signups: typeof obj.signups === "boolean" ? obj.signups : true,
    leaderboard: typeof obj.leaderboard === "boolean" ? obj.leaderboard : true,
  };
}

export async function getFlags(): Promise<Flags> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.flags;
  let flags = DEFAULT_FLAGS;
  const sql = getSql();
  if (sql) {
    try {
      const rows = await sql`select value from app_settings where key = 'flags' limit 1`;
      if (rows[0]) flags = parseFlags(rows[0].value);
    } catch {
      // Keep the defaults.
    }
  }
  cache = { flags, at: Date.now() };
  return flags;
}

export async function setFlags(flags: Flags): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Database not configured");
  await sql`
    insert into app_settings (key, value, updated_at)
    values ('flags', ${JSON.stringify(flags)}::jsonb, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
  cache = { flags, at: Date.now() };
}
