"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings/useSettings";
import { speak, stopSpeaking, voiceSupported, type VoiceLanguage } from "@/lib/voice";

export default function ListenButton({
  text,
  language,
  auto = false,
}: {
  text: string;
  language: VoiceLanguage;
  /** Read it aloud right away, if the student turned voice on. */
  auto?: boolean;
}) {
  const { voice } = useSettings();
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(voiceSupported());
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (auto && voice && voiceSupported()) {
      setSpeaking(true);
      speak(text, language, () => setSpeaking(false));
    }
    // Only when this message first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) return null;

  function toggle() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speak(text, language, () => setSpeaking(false));
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-slate-300 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
    >
      {speaking ? "⏹ Stop" : "🔊 Listen"}
    </button>
  );
}
