interface Bucket {
  count: number;
  resetAt: number;
}

// Remembered in the server's memory only. It resets when the server restarts.
// Many students in one school can share one internet address, so the limit is
// generous. A stronger, per-student limiter comes with accounts in a later step.
const buckets = new Map<string, Bucket>();

export function rateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000,
): { ok: boolean; retryAfter: number } {
  const now = Date.now();

  if (buckets.size > 1000) {
    for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}
