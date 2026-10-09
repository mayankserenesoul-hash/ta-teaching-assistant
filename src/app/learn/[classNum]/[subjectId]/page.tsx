import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomTopic from "@/components/CustomTopic";
import { getSubject, isStream, isValidClass } from "@/lib/curriculum/data";
import { THEMES } from "@/lib/curriculum/themes";

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ classNum: string; subjectId: string }>;
  searchParams: Promise<{ stream?: string }>;
}) {
  const { classNum: rawClass, subjectId } = await params;
  const { stream: rawStream } = await searchParams;

  const classNum = Number(rawClass);
  if (!isValidClass(classNum)) notFound();

  const stream = isStream(rawStream) ? rawStream : undefined;
  const subject = getSubject(classNum, subjectId, stream);
  if (!subject) notFound();

  const theme = THEMES[subject.theme];
  const streamQuery = stream ? `?stream=${stream}` : "";
  const backHref = `/learn/${classNum}${streamQuery}`;

  // Step 4 builds the "What do you want to do?" page here.
  const modesBase = `/learn/${classNum}/${subject.id}/mode${streamQuery}`;

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-5xl px-6 py-14">
        <Link href={backHref} className="text-sm text-cyan-300 hover:underline">
          ← Back to Class {classNum} subjects
        </Link>

        <div className="mt-6 flex items-center gap-5">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${theme.gradient} text-4xl font-bold text-slate-950 shadow-lg`}
            aria-hidden="true"
          >
            {subject.icon}
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold text-white">
              {subject.name}
            </h1>
            <p className={`mt-1 text-sm font-medium ${theme.text}`}>
              Class {classNum} · {theme.world}
            </p>
          </div>
        </div>

        {subject.textbook && (
          <p className="mt-4 text-sm text-slate-400">
            Based on: {subject.textbook}
          </p>
        )}

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-white">
            Popular topics
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subject.topics.map((topic) => (
              <Link
                key={topic}
                href={`${modesBase}${streamQuery ? "&" : "?"}topic=${encodeURIComponent(topic)}`}
                className={`glass rounded-2xl p-5 font-medium text-white transition hover:-translate-y-1 ${theme.border}`}
              >
                {topic}
              </Link>
            ))}
          </div>
        </section>

        <section className="glass mt-12 rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-white">
            Or type your own topic
          </h2>
          <p className="mb-4 mt-1 text-sm text-slate-400">
            Anything you want to learn. TA will work out the rest.
          </p>
          <CustomTopic baseHref={modesBase} />
        </section>
      </main>
      <Footer />
    </>
  );
}
