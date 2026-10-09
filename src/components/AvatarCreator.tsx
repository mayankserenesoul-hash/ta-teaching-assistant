"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AvatarPreview from "@/components/AvatarPreview";
import {
  ACCENT_COLORS,
  ACCESSORY_OPTIONS,
  DEFAULT_AVATAR,
  FACE_OPTIONS,
  HAIR_COLORS,
  HAIR_OPTIONS,
  OUTFIT_OPTIONS,
  SKIN_TONES,
  SUBJECT_LOOKS,
  type AvatarConfig,
  type AvatarOption,
  type ColorOption,
} from "@/lib/avatar/data";
import { loadAvatar, saveAvatar } from "@/lib/avatar/storage";
import type { ThemeId } from "@/lib/curriculum/types";

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function unlocked<T extends string>(options: AvatarOption<T>[]): T[] {
  return options.filter((o) => !o.locked).map((o) => o.id);
}

function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: AvatarOption<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-slate-300">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              disabled={o.locked}
              aria-pressed={active}
              title={
                o.locked
                  ? "Locked: you will unlock this by earning XP (coming soon)"
                  : undefined
              }
              onClick={() => onChange(o.id)}
              className={`rounded-xl border px-3 py-2 text-sm transition ${
                active
                  ? "border-cyan-400 bg-cyan-400/15 text-white"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              } ${o.locked ? "cursor-not-allowed opacity-50" : ""}`}
            >
              {o.locked ? "🔒 " : ""}
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function SwatchGroup({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: ColorOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-slate-300">
        {label}
      </legend>
      <div className="flex flex-wrap gap-3">
        {colors.map((c) => {
          const active = c.value.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={c.value}
              type="button"
              aria-label={c.name}
              aria-pressed={active}
              title={c.name}
              onClick={() => onChange(c.value)}
              style={{ backgroundColor: c.value }}
              className={`h-9 w-9 rounded-full border-2 transition hover:scale-110 ${
                active ? "border-white ring-2 ring-cyan-400" : "border-white/20"
              }`}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

export default function AvatarCreator({
  nextHref,
  theme,
}: {
  nextHref: string;
  theme?: ThemeId;
}) {
  const router = useRouter();
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [error, setError] = useState("");

  // Load a previously saved avatar (guest progress in this browser).
  useEffect(() => {
    const saved = loadAvatar();
    if (saved) setConfig(saved);
  }, []);

  function update<K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }));
    setError("");
  }

  function matchSubject() {
    if (!theme) return;
    const look = SUBJECT_LOOKS[theme];
    setConfig((c) => ({ ...c, outfit: look.outfit, accessory: look.accessory }));
  }

  function randomise() {
    setConfig({
      skin: randomItem(SKIN_TONES).value,
      hair: randomItem(unlocked(HAIR_OPTIONS)),
      hairColor: randomItem(HAIR_COLORS).value,
      face: randomItem(unlocked(FACE_OPTIONS)),
      outfit: randomItem(unlocked(OUTFIT_OPTIONS)),
      accessory: randomItem(unlocked(ACCESSORY_OPTIONS)),
      accent: randomItem(ACCENT_COLORS).value,
    });
  }

  function save() {
    if (!saveAvatar(config)) {
      setError(
        "Your browser would not let TA save the avatar. You can still continue without saving.",
      );
      return;
    }
    router.push(nextHref);
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[320px_1fr]">
      {/* Preview + actions */}
      <div className="glass h-fit rounded-3xl p-6 text-center lg:sticky lg:top-24">
        <AvatarPreview config={config} size={220} className="mx-auto" />

        {theme && (
          <button
            type="button"
            onClick={matchSubject}
            className="btn-ghost mt-5 w-full rounded-xl px-4 py-2.5 text-sm"
          >
            ✨ Match my subject ({SUBJECT_LOOKS[theme].label})
          </button>
        )}
        <button
          type="button"
          onClick={randomise}
          className="btn-ghost mt-3 w-full rounded-xl px-4 py-2.5 text-sm"
        >
          🎲 Surprise me
        </button>
        <button
          type="button"
          onClick={save}
          className="btn-primary mt-3 w-full rounded-xl px-4 py-3"
        >
          Save and continue
        </button>
        <Link
          href={nextHref}
          className="mt-3 block text-sm text-slate-400 hover:text-white"
        >
          Skip for now
        </Link>

        {error && (
          <p role="alert" className="mt-4 text-sm text-rose-300">
            {error}
          </p>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Guest progress: saved on this computer only.
        </p>
      </div>

      {/* Options */}
      <div className="glass space-y-7 rounded-3xl p-6 sm:p-8">
        <ChipGroup
          label="Hair style"
          options={HAIR_OPTIONS}
          value={config.hair}
          onChange={(v) => update("hair", v)}
        />
        <SwatchGroup
          label="Hair colour"
          colors={HAIR_COLORS}
          value={config.hairColor}
          onChange={(v) => update("hairColor", v)}
        />
        <SwatchGroup
          label="Skin tone"
          colors={SKIN_TONES}
          value={config.skin}
          onChange={(v) => update("skin", v)}
        />
        <ChipGroup
          label="Face"
          options={FACE_OPTIONS}
          value={config.face}
          onChange={(v) => update("face", v)}
        />
        <ChipGroup
          label="Outfit"
          options={OUTFIT_OPTIONS}
          value={config.outfit}
          onChange={(v) => update("outfit", v)}
        />
        <ChipGroup
          label="Accessory"
          options={ACCESSORY_OPTIONS}
          value={config.accessory}
          onChange={(v) => update("accessory", v)}
        />
        <SwatchGroup
          label="Accent colour"
          colors={ACCENT_COLORS}
          value={config.accent}
          onChange={(v) => update("accent", v)}
        />
      </div>
    </div>
  );
}
