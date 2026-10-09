import { dayKey, parseProgress, type Progress } from "./model";

// Talks to the server about progress. Used only when a student is logged in.
// This file never touches the browser's saved copy (storage.ts does that).

let loggedIn = false;

export function setLoggedIn(value: boolean): void {
  loggedIn = value;
}

export function isLoggedIn(): boolean {
  return loggedIn;
}

/** Works out what the student was doing from the page address, e.g. /learn/9/physics/mode/quiz?topic=Sound */
function activityFromAddress(): { mode: string; classNum?: number; subject?: string; topic?: string } {
  const match = window.location.pathname.match(/^\/learn\/(\d+)\/([^/]+)\/mode\/([^/]+)/);
  if (!match) return { mode: "other" };
  const classNum = Number(match[1]);
  const topic = new URLSearchParams(window.location.search).get("topic") ?? undefined;
  return {
    mode: decodeURIComponent(match[3]).slice(0, 20),
    classNum: classNum >= 1 && classNum <= 12 ? classNum : undefined,
    subject: decodeURIComponent(match[2]).slice(0, 60),
    topic: topic?.slice(0, 200),
  };
}

async function readProgress(res: Response): Promise<Progress | null> {
  if (!res.ok) return null;
  const data = (await res.json()) as { progress?: unknown };
  return data.progress ? parseProgress(data.progress) : null;
}

/** Tells the server an activity was finished. Returns the server's new totals, or null on any problem. */
export async function pushActivity(xp: number): Promise<Progress | null> {
  if (!loggedIn) return null;
  try {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ xp, day: dayKey(new Date()), ...activityFromAddress() }),
    });
    return await readProgress(res);
  } catch {
    return null;
  }
}

export async function pullProgress(): Promise<Progress | null> {
  try {
    return await readProgress(await fetch("/api/progress", { cache: "no-store" }));
  } catch {
    return null;
  }
}

export async function importGuestProgress(progress: Progress): Promise<Progress | null> {
  try {
    const res = await fetch("/api/progress/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress }),
    });
    return await readProgress(res);
  } catch {
    return null;
  }
}
