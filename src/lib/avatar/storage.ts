import { parseAvatar, type AvatarConfig } from "./data";

// The avatar is saved only in THIS browser on THIS computer ("guest progress").
const KEY = "ta.avatar.v1";

export function loadAvatar(): AvatarConfig | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? parseAvatar(JSON.parse(raw)) : null;
  } catch {
    return null; // storage blocked or data broken: behave as "no avatar yet"
  }
}

export function saveAvatar(config: AvatarConfig): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}
