type Level = "info" | "warn" | "error";

/**
 * Writes one JSON line per event to the terminal (server side only).
 * Never log API keys or students' typed text here.
 * In Step 11 these events will also be saved for the Admin logs page.
 */
function write(level: Level, event: string, details?: Record<string, unknown>) {
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    event,
    ...details,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (event: string, details?: Record<string, unknown>) =>
    write("info", event, details),
  warn: (event: string, details?: Record<string, unknown>) =>
    write("warn", event, details),
  error: (event: string, details?: Record<string, unknown>) =>
    write("error", event, details),
};
