export interface Settings {
  /** Short sound effects for right answers, level-ups and so on. */
  sound: boolean;
  /** Read TA's newest answer aloud automatically. */
  voice: boolean;
}

export const DEFAULT_SETTINGS: Settings = { sound: true, voice: false };
export const SETTINGS_EVENT = "ta:settings";
const KEY = "ta.settings.v1";

export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const data = JSON.parse(raw) as Record<string, unknown>;
    return {
      sound: typeof data.sound === "boolean" ? data.sound : DEFAULT_SETTINGS.sound,
      voice: typeof data.voice === "boolean" ? data.voice : DEFAULT_SETTINGS.voice,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(change: Partial<Settings>): Settings {
  const next = { ...loadSettings(), ...change };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the setting still applies until the page is closed.
  }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
  return next;
}
