import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuizPlayer from "@/components/QuizPlayer";
import { getSubject, isStream, isValidClass } from "@/lib/curriculum/data";
import { modeLink, subjectLink } from "@/lib/curriculum/links";
import { THEMES } from "@/lib/curriculum/themes";

export default async function QuizPage({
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
  const modesHref = modeLink(classNum, subject.id, stream, topic);

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-3xl px-6 py-14">
        <Link href={modesHref} className="text-sm text-cyan-300 hover:underline">
          ← Back to all modes
        </Link>
        <div className="mt-6 mb-8">
          <p className={`text-sm font-medium ${theme.text}`}>
            Quiz · Class {classNum} · {subject.name}
          </p>
          <h1 className="font-display break-words text-2xl font-bold text-white sm:text-3xl">
            {topic}
          </h1>
        </div>
        <QuizPlayer
          classNum={classNum}
          subjectName={subject.name}
          topic={topic}
          language={subject.language ?? "en"}
          tutorHref={modeLink(classNum, subject.id, stream, topic, "tutor")}
          modesHref={modesHref}
          variant="quiz"
        />
      </main>
      <Footer />
    </>
  );
}
