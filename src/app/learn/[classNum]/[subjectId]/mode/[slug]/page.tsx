import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatPanel from "@/components/ChatPanel";
import QuizPlayer from "@/components/QuizPlayer";
import StudyPlayer from "@/components/StudyPlayer";
import ExamPlayer from "@/components/ExamPlayer";
import GamePlayer from "@/components/GamePlayer";
import type { ChatMode } from "@/lib/ai/prompts";
import { getSubject, isStream, isValidClass } from "@/lib/curriculum/data";
import { modeLink, subjectLink } from "@/lib/curriculum/links";
import { THEMES } from "@/lib/curriculum/themes";
import { isQuizVariant, QUIZ_VARIANTS } from "@/lib/quiz/variants";
import { isStudyKind, STUDY_LABEL } from "@/lib/study/kinds";

interface ChatModeConfig {
  mode: ChatMode;
  title: string;
  startLabel?: string;
  startPrompt?: (topic: string) => string;
  suggestions: string[];
  emptyTitle: string;
  emptyText: string;
}

// To add another chat-style mode later: add its rules in prompts.ts,
// then add one entry here and one in modes.ts.
const CONFIGS: Record<string, ChatModeConfig> = {
  story: {
    mode: "story",
    title: "Story Mode",
    startLabel: "Begin the adventure",
    startPrompt: (t) => `Start a story adventure that teaches me "${t}".`,
    suggestions: ["Give me a harder challenge.", "Explain what just happened.", "Make the story shorter."],
    emptyTitle: "Your adventure awaits",
    emptyText: "Press Begin the adventure. You are the hero, and this topic is your power.",
  },
  homework: {
    mode: "homework",
    title: "Homework Help",
    suggestions: ["Give me a hint only.", "Check my answer.", "Show me the first step."],
    emptyTitle: "Paste your homework question",
    emptyText: "Type or paste the question. TA will guide you step by step instead of just giving the answer.",
  },
  doubt: {
    mode: "doubt",
    title: "Doubt Solver",
    suggestions: ["Explain it again, more simply.", "Give me another example.", "Compare it with something I know."],
    emptyTitle: "What is confusing you?",
    emptyText: "Describe the part you don't understand. TA will explain it again with an example and an analogy.",
  },
  plan: {
    mode: "plan",
    title: "Study Plan",
    startLabel: "Build my plan",
    startPrompt: (t) => `Help me make a study plan for "${t}".`,
    suggestions: ["Make it shorter.", "Add more revision time.", "I have only 30 minutes a day."],
    emptyTitle: "Let's plan your study",
    emptyText: "Press Build my plan. TA will ask how much time you have, then make a day-by-day plan.",
  },
};

export default async function ChatModePage({
  params,
  searchParams,
}: {
  params: Promise<{ classNum: string; subjectId: string; slug: string }>;
  searchParams: Promise<{ stream?: string; topic?: string }>;
}) {
  const { classNum: rawClass, subjectId, slug } = await params;
  const { stream: rawStream, topic: rawTopic } = await searchParams;

  const config = Object.hasOwn(CONFIGS, slug) ? CONFIGS[slug] : undefined;
  const quizVariant = isQuizVariant(slug) ? slug : undefined;
  const studyKind = isStudyKind(slug) ? slug : undefined;
  const isExam = slug === "exam";
  const isGames = slug === "games";
  if (!config && !quizVariant && !studyKind && !isExam && !isGames) notFound();
  const title =
    config?.title ??
    (quizVariant
      ? QUIZ_VARIANTS[quizVariant].label
      : studyKind
        ? STUDY_LABEL[studyKind]
        : isExam
          ? "Exam Mode"
          : "Mini Games");

  const classNum = Number(rawClass);
  if (!isValidClass(classNum)) notFound();

  const stream = isStream(rawStream) ? rawStream : undefined;
  const subject = getSubject(classNum, subjectId, stream);
  if (!subject) notFound();

  const topic = rawTopic?.trim().slice(0, 200);
  if (!topic) redirect(subjectLink(classNum, subject.id, stream));

  const theme = THEMES[subject.theme];

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-4xl px-6 py-14">
        <Link
          href={modeLink(classNum, subject.id, stream, topic)}
          className="text-sm text-cyan-300 hover:underline"
        >
          ← Back to all modes
        </Link>

        <div className="mt-6 flex items-center gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.gradient} text-2xl font-bold text-slate-950`}
            aria-hidden="true"
          >
            {subject.icon}
          </div>
          <div className="min-w-0">
            <p className={`text-sm font-medium ${theme.text}`}>
              {title} · Class {classNum} · {subject.name}
            </p>
            <h1 className="font-display break-words text-2xl font-bold text-white sm:text-3xl">
              {topic}
            </h1>
          </div>
        </div>

        <div className="mt-8">
          {config ? (
            <ChatPanel
              context={{
                classNum,
                subjectName: subject.name,
                topic,
                language: subject.language ?? "en",
                mode: config.mode,
              }}
              startLabel={config.startLabel}
              startPrompt={config.startPrompt?.(topic)}
              suggestions={config.suggestions}
              emptyTitle={config.emptyTitle}
              emptyText={config.emptyText}
            />
          ) : isExam ? (
            <ExamPlayer
              classNum={classNum}
              subjectName={subject.name}
              topic={topic}
              language={subject.language ?? "en"}
              tutorHref={modeLink(classNum, subject.id, stream, topic, "tutor")}
              modesHref={modeLink(classNum, subject.id, stream, topic)}
            />
          ) : isGames ? (
            <GamePlayer
              classNum={classNum}
              subjectName={subject.name}
              topic={topic}
              language={subject.language ?? "en"}
              tutorHref={modeLink(classNum, subject.id, stream, topic, "tutor")}
              modesHref={modeLink(classNum, subject.id, stream, topic)}
            />
          ) : studyKind ? (
            <StudyPlayer
              kind={studyKind}
              classNum={classNum}
              subjectName={subject.name}
              topic={topic}
              language={subject.language ?? "en"}
              tutorHref={modeLink(classNum, subject.id, stream, topic, "tutor")}
              quizHref={modeLink(classNum, subject.id, stream, topic, "quiz")}
            />
          ) : (
            <QuizPlayer
              classNum={classNum}
              subjectName={subject.name}
              topic={topic}
              language={subject.language ?? "en"}
              tutorHref={modeLink(classNum, subject.id, stream, topic, "tutor")}
              modesHref={modeLink(classNum, subject.id, stream, topic)}
              variant={quizVariant!}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
