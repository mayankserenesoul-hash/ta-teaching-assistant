"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useUser } from "@/lib/auth/useUser";
import { saveSettings } from "@/lib/settings/storage";
import { useSettings } from "@/lib/settings/useSettings";
import { playSound } from "@/lib/sound";
import { voiceSupported } from "@/lib/voice";

function Switch({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 ${
          checked ? "bg-cyan-400" : "bg-white/20"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsMenu() {
  const settings = useSettings();
  const { user, accounts } = useUser();
  const [open, setOpen] = useState(false);
  const [canSpeak, setCanSpeak] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setCanSpeak(voiceSupported()), []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Settings"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-200 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      >
        <span aria-hidden="true">⚙️</span>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Settings"
          className="glass absolute right-0 top-12 z-50 w-72 space-y-4 rounded-2xl p-4 shadow-xl"
        >
          {accounts && (
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="block rounded-xl border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {user ? `👤 ${user.nickname}` : "👤 Log in or make an account"}
            </Link>
          )}
          <Switch
            label="Sound effects"
            hint="Short sounds for answers and rewards"
            checked={settings.sound}
            onChange={(value) => {
              saveSettings({ sound: value });
              if (value) playSound("correct");
            }}
          />
          <Switch
            label="Read answers aloud"
            hint={canSpeak ? "TA reads its newest answer. Uses your browser's voice." : "Not supported in this browser"}
            checked={settings.voice && canSpeak}
            disabled={!canSpeak}
            onChange={(value) => saveSettings({ voice: value })}
          />
        </div>
      )}
    </div>
  );
}
