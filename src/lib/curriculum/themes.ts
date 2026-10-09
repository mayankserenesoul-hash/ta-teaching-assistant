import type { ThemeId } from "./types";

export interface Theme {
  world: string; // name of the visual world
  gradient: string; // colour gradient for badges and bars
  border: string; // hover border colour
  text: string; // accent text colour
}

// Full class names are written out on purpose so Tailwind can find them.
export const THEMES: Record<ThemeId, Theme> = {
  science: {
    world: "The Laboratory",
    gradient: "from-emerald-400 to-cyan-500",
    border: "hover:border-emerald-400/60",
    text: "text-emerald-300",
  },
  history: {
    world: "The Explorer's Archive",
    gradient: "from-amber-400 to-orange-600",
    border: "hover:border-amber-400/60",
    text: "text-amber-300",
  },
  geography: {
    world: "The Globe",
    gradient: "from-sky-400 to-teal-500",
    border: "hover:border-sky-400/60",
    text: "text-sky-300",
  },
  math: {
    world: "The Pattern Realm",
    gradient: "from-violet-400 to-indigo-500",
    border: "hover:border-violet-400/60",
    text: "text-violet-300",
  },
  computer: {
    world: "The Cyber Grid",
    gradient: "from-lime-400 to-green-600",
    border: "hover:border-lime-400/60",
    text: "text-lime-300",
  },
  english: {
    world: "The Grand Library",
    gradient: "from-rose-400 to-pink-600",
    border: "hover:border-rose-400/60",
    text: "text-rose-300",
  },
  hindi: {
    world: "The Sahitya Sabha",
    gradient: "from-orange-400 to-red-500",
    border: "hover:border-orange-400/60",
    text: "text-orange-300",
  },
  sanskrit: {
    world: "The Ancient Manuscript Hall",
    gradient: "from-yellow-300 to-amber-600",
    border: "hover:border-yellow-400/60",
    text: "text-yellow-300",
  },
  commerce: {
    world: "The Trading Floor",
    gradient: "from-blue-400 to-indigo-600",
    border: "hover:border-blue-400/60",
    text: "text-blue-300",
  },
  civics: {
    world: "The Constitution Hall",
    gradient: "from-slate-300 to-blue-500",
    border: "hover:border-slate-300/60",
    text: "text-slate-200",
  },
  economics: {
    world: "The Market Graph",
    gradient: "from-teal-400 to-emerald-600",
    border: "hover:border-teal-400/60",
    text: "text-teal-300",
  },
  arts: {
    world: "The Creative Studio",
    gradient: "from-fuchsia-400 to-pink-500",
    border: "hover:border-fuchsia-400/60",
    text: "text-fuchsia-300",
  },
  moral: {
    world: "The Calm Garden",
    gradient: "from-green-300 to-teal-400",
    border: "hover:border-green-300/60",
    text: "text-green-200",
  },
  general: {
    world: "The Discovery Hub",
    gradient: "from-cyan-400 to-violet-500",
    border: "hover:border-cyan-400/60",
    text: "text-cyan-300",
  },
};
