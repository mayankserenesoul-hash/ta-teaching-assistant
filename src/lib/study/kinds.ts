export type StudyKind = "revision" | "flashcards";

export const STUDY_LABEL: Record<StudyKind, string> = {
  revision: "Revision",
  flashcards: "Flashcards",
};

export function isStudyKind(value: string): value is StudyKind {
  return Object.hasOwn(STUDY_LABEL, value);
}
