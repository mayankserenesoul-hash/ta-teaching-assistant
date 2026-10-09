import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatPanel from "@/components/ChatPanel";
import { getSubject, isStream, isValidClass } from "@/lib/curriculum/data";
import { modeLink, subjectLink } from "@/lib/curriculum/links";
import { THEMES } from "@/lib/curriculum/themes";

export default async function TutorPage({
  params,
  searchParams,
}: {
  params: Promise<{ classNum: string; subjectId: string }>;
  searchParams: Promise<{ stream?: string; topic?: string }>;
}) {
  const { classNum: rawClass, subjectId } = await params;
  const { stream: rawStream, topic: rawTopic } = await searchParams;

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
              AI Tutor · Class {classNum} · {subject.name}
            </p>
            <h1 className="font-display break-words text-2xl font-bold text-white sm:text-3xl">
              {topic}
            </h1>
          </div>
        </div>

        <div className="mt-8">
          <ChatPanel
            context={{
              classNum,
              subjectName: subject.name,
              topic,
              language: subject.language ?? "en",
              mode: "tutor",
            }}
            startLabel="Start the lesson"
            startPrompt={`Teach me "${topic}" step by step, starting from the basics.`}
            suggestions={[
              "Explain it with a real-life example.",
              "Explain it like I'm 10 years old.",
              "Quiz me with one question.",
              "What mistakes do students often make here?",
            ]}
            emptyTitle="Your AI Tutor is ready"
            emptyText="Press Start the lesson, or ask your own question about this topic."
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
