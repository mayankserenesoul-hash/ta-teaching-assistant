export type Band = "primary" | "middle" | "secondary" | "senior";

export type Stream = "science" | "commerce" | "arts";

export type ThemeId =
  | "science"
  | "history"
  | "geography"
  | "math"
  | "computer"
  | "english"
  | "hindi"
  | "sanskrit"
  | "commerce"
  | "civics"
  | "economics"
  | "arts"
  | "moral"
  | "general";

export interface Subject {
  id: string; // used in the web address, e.g. "physics"
  name: string;
  description: string;
  theme: ThemeId;
  icon: string;
  group?: string; // e.g. "Science & Technology"
  textbook?: string;
  language?: "en" | "hi" | "sa"; // language of the learning content
  topics: string[]; // starter "popular topics"
}

export interface StreamInfo {
  id: Stream;
  name: string;
  description: string;
  icon: string;
  theme: ThemeId;
}
