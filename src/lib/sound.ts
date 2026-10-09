import { loadSettings } from "@/lib/settings/storage";

export type SoundName = "correct" | "wrong" | "finish" | "levelup";

// Each sound is a few short notes made by the browser itself: [pitch in Hz, start in seconds, length in seconds].
// No sound files are needed.
const NOTES: Record<SoundName, [number, number, number][]> = {
  correct: [[660, 0, 0.12], [880, 0.1, 0.18]],
  wrong: [[220, 0, 0.22]],
  finish: [[523, 0, 0.14], [659, 0.14, 0.14], [784, 0.28, 0.26]],
  levelup: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.34]],
};

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  try {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    context ??= new AudioCtor();
    if (context.state === "suspended") void context.resume();
    return context;
  } catch {
    return null;
  }
}

/** Plays a short sound if the student has sound turned on. Never throws. */
export function playSound(name: SoundName): void {
  if (typeof window === "undefined" || !loadSettings().sound) return;
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    for (const [freq, start, length] of NOTES[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = name === "wrong" ? "triangle" : "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.1, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + length + 0.05);
    }
  } catch {
    // Sound is a nice extra. If it fails, the app carries on silently.
  }
}
