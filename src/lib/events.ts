import { getSql } from "@/lib/db";

/**
 * Saves an event for the Admin logs page. Best effort: if the database is
 * missing or slow, the app carries on. Never pass keys, passwords or students' typed text.
 */
export async function recordEvent(
  level: "info" | "warn" | "error",
  event: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  try {
    const sql = getSql();
    if (!sql) return;
    await sql`insert into app_events (level, event, details) values (${level}, ${event}, ${JSON.stringify(details)}::jsonb)`;
  } catch {
    // Logging must never break the app.
  }
}
