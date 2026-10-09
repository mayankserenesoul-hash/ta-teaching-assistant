import type { ThemeId } from "@/lib/curriculum/types";

export type HairId = "short" | "long" | "curly" | "bun" | "bald";
export type FaceId = "happy" | "cool" | "wink" | "surprised";
export type OutfitId =
  | "tshirt"
  | "labcoat"
  | "explorer"
  | "hoodie"
  | "suit"
  | "scholar"
  | "astronaut";
export type AccessoryId =
  | "none"
  | "glasses"
  | "goggles"
  | "explorerHat"
  | "gradCap"
  | "headset"
  | "crown";

export interface AvatarConfig {
  skin: string;
  hair: HairId;
  hairColor: string;
  face: FaceId;
  outfit: OutfitId;
  accessory: AccessoryId;
  accent: string;
}

export interface AvatarOption<T extends string> {
  id: T;
  label: string;
  /** Locked items are shown but cannot be chosen until the XP system exists. */
  locked?: boolean;
}

export interface ColorOption {
  value: string;
  name: string;
}

export const HAIR_OPTIONS: AvatarOption<HairId>[] = [
  { id: "short", label: "Short" },
  { id: "long", label: "Long" },
  { id: "curly", label: "Curly" },
  { id: "bun", label: "Bun" },
  { id: "bald", label: "None" },
];

export const FACE_OPTIONS: AvatarOption<FaceId>[] = [
  { id: "happy", label: "Happy" },
  { id: "cool", label: "Cool" },
  { id: "wink", label: "Wink" },
  { id: "surprised", label: "Surprised" },
];

export const OUTFIT_OPTIONS: AvatarOption<OutfitId>[] = [
  { id: "tshirt", label: "T-shirt" },
  { id: "labcoat", label: "Lab coat" },
  { id: "explorer", label: "Explorer" },
  { id: "hoodie", label: "Cyber hoodie" },
  { id: "suit", label: "Business suit" },
  { id: "scholar", label: "Scholar robe" },
  { id: "astronaut", label: "Astronaut", locked: true },
];

export const ACCESSORY_OPTIONS: AvatarOption<AccessoryId>[] = [
  { id: "none", label: "None" },
  { id: "glasses", label: "Glasses" },
  { id: "goggles", label: "Goggles" },
  { id: "explorerHat", label: "Explorer hat" },
  { id: "gradCap", label: "Graduation cap" },
  { id: "headset", label: "Headset" },
  { id: "crown", label: "Gold crown", locked: true },
];

export const SKIN_TONES: ColorOption[] = [
  { value: "#fde2c8", name: "Light" },
  { value: "#f5c9a0", name: "Fair" },
  { value: "#d9a066", name: "Tan" },
  { value: "#b87a4b", name: "Brown" },
  { value: "#8d5524", name: "Deep brown" },
  { value: "#5e3a1c", name: "Dark" },
];

export const HAIR_COLORS: ColorOption[] = [
  { value: "#1f1308", name: "Black" },
  { value: "#4a2c12", name: "Brown" },
  { value: "#8b5a2b", name: "Light brown" },
  { value: "#d6a24b", name: "Blonde" },
  { value: "#c0392b", name: "Red" },
  { value: "#6d28d9", name: "Purple" },
  { value: "#0ea5e9", name: "Blue" },
];

export const ACCENT_COLORS: ColorOption[] = [
  { value: "#22d3ee", name: "Cyan" },
  { value: "#8b5cf6", name: "Violet" },
  { value: "#f472b6", name: "Pink" },
  { value: "#34d399", name: "Green" },
  { value: "#fbbf24", name: "Amber" },
  { value: "#fb7185", name: "Rose" },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: "#f5c9a0",
  hair: "short",
  hairColor: "#4a2c12",
  face: "happy",
  outfit: "tshirt",
  accessory: "none",
  accent: "#22d3ee",
};

/** Automatic subject-themed equipment (used by "Match my subject"). */
export const SUBJECT_LOOKS: Record<
  ThemeId,
  { label: string; outfit: OutfitId; accessory: AccessoryId }
> = {
  science: { label: "Lab coat + goggles", outfit: "labcoat", accessory: "goggles" },
  history: { label: "Explorer gear", outfit: "explorer", accessory: "explorerHat" },
  geography: { label: "Explorer gear", outfit: "explorer", accessory: "none" },
  math: { label: "Mathematician", outfit: "scholar", accessory: "glasses" },
  computer: { label: "Cyber coder", outfit: "hoodie", accessory: "headset" },
  english: { label: "Scholar", outfit: "scholar", accessory: "glasses" },
  hindi: { label: "Scholar", outfit: "scholar", accessory: "glasses" },
  sanskrit: { label: "Ancient scholar", outfit: "scholar", accessory: "none" },
  commerce: { label: "Business look", outfit: "suit", accessory: "none" },
  civics: { label: "Civic leader", outfit: "suit", accessory: "none" },
  economics: { label: "Market analyst", outfit: "suit", accessory: "glasses" },
  arts: { label: "Creative artist", outfit: "tshirt", accessory: "none" },
  moral: { label: "Calm and kind", outfit: "tshirt", accessory: "none" },
  general: { label: "Explorer of ideas", outfit: "tshirt", accessory: "gradCap" },
};

/* ---------- Safe loading: never trust data from the browser ---------- */

const HEX = /^#[0-9a-fA-F]{6}$/;

function allowed<T extends string>(
  options: AvatarOption<T>[],
  id: unknown,
): id is T {
  return options.some((o) => o.id === id && !o.locked);
}

/** Returns a valid avatar, or null if the stored data is broken or tampered with. */
export function parseAvatar(value: unknown): AvatarConfig | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;

  const { skin, hairColor, accent, hair, face, outfit, accessory } = v;

  if (typeof skin !== "string" || !HEX.test(skin)) return null;
  if (typeof hairColor !== "string" || !HEX.test(hairColor)) return null;
  if (typeof accent !== "string" || !HEX.test(accent)) return null;
  if (!allowed(HAIR_OPTIONS, hair)) return null;
  if (!allowed(FACE_OPTIONS, face)) return null;
  if (!allowed(OUTFIT_OPTIONS, outfit)) return null;
  if (!allowed(ACCESSORY_OPTIONS, accessory)) return null;

  return { skin, hairColor, accent, hair, face, outfit, accessory };
}
