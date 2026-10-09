export type VoiceLanguage = "en" | "hi" | "sa";

// Browsers have no Sanskrit voice, so Sanskrit uses a Hindi voice (same script and sounds).
const LANG_CODE: Record<VoiceLanguage, string> = {
  en: "en-IN",
  hi: "hi-IN",
  sa: "hi-IN",
};

export function voiceSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function stopSpeaking(): void {
  if (voiceSupported()) window.speechSynthesis.cancel();
}

/** Reads text aloud with the browser's own voice. Nothing is sent anywhere. */
export function speak(text: string, language: VoiceLanguage, onEnd?: () => void): void {
  if (!voiceSupported()) return;
  const clean = text.replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim().slice(0, 2500);
  if (!clean) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = LANG_CODE[language];
  utterance.rate = 0.95;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}
