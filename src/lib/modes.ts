export interface LearningMode {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** The build step in which this mode becomes real. */
  availableIn: string;
  /** True only when the mode really works. */
  live?: boolean;
  /** Web address piece for live modes, e.g. "tutor". */
  slug?: string;
}

export const MODES: LearningMode[] = [
  { id: "quiz", name: "Test / Quiz", icon: "📝", description: "Questions with score, XP, hearts and instant feedback.", availableIn: "Step 6", live: true, slug: "quiz" },
  { id: "revision", name: "Revision", icon: "📖", description: "Key points, definitions, formulas and examples.", availableIn: "Step 7", live: true, slug: "revision" },
  { id: "flashcards", name: "Flashcards", icon: "🃏", description: "Flip cards and mark what you know.", availableIn: "Step 7", live: true, slug: "flashcards" },
  { id: "tutor", name: "AI Tutor", icon: "🤖", description: "Learn step by step and ask follow-up questions.", availableIn: "Step 5", live: true, slug: "tutor" },
  { id: "story", name: "Story Mode", icon: "🚀", description: "Turn the topic into an educational adventure.", availableIn: "Step 7", live: true, slug: "story" },
  { id: "practice", name: "Practice", icon: "🎯", description: "More questions that adapt to how you are doing.", availableIn: "Step 7", live: true, slug: "practice" },
  { id: "homework", name: "Homework Help", icon: "✏️", description: "Get guided to the answer, not just handed it.", availableIn: "Step 7", live: true, slug: "homework" },
  { id: "doubt", name: "Doubt Solver", icon: "💭", description: "Explained again with an example and an analogy.", availableIn: "Step 7", live: true, slug: "doubt" },
  { id: "plan", name: "Study Plan", icon: "🗓️", description: "A plan built around your time and weak areas.", availableIn: "Step 7", live: true, slug: "plan" },
  { id: "games", name: "Mini Games", icon: "🎮", description: "Quick games made for this subject.", availableIn: "Step 7", live: true, slug: "games" },
  { id: "boss", name: "Challenge / Boss Battle", icon: "👾", description: "Hard questions that earn big rewards.", availableIn: "Step 7", live: true, slug: "boss" },
  { id: "exam", name: "Exam Mode", icon: "⏱️", description: "Timer, sections, marks and a full analysis.", availableIn: "Step 7", live: true, slug: "exam" },
];
