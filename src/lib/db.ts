import { neon } from "@neondatabase/serverless";

/** One row from the database: column name -> value. */
export type Row = Record<string, unknown>;

/** The shape of the sql`...` function we use everywhere. It always returns a list of rows. */
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>;

let cached: Sql | null = null;

/** True when DATABASE_URL is set. Without it, TA still works in guest mode. */
export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Returns the SQL function, or null when no database is set up.
 * Always write queries as sql`select ... where id = ${value}` so values are sent safely.
 * Never build a query by joining strings.
 */
export function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  cached ??= neon(url) as unknown as Sql;
  return cached;
}
