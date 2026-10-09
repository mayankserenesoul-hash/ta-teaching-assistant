import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SubjectCard from "@/components/SubjectCard";
import {
  BAND_LABELS,
  STREAMS,
  getBand,
  getSubjects,
  isStream,
  isValidClass,
} from "@/lib/curriculum/data";
import { THEMES } from "@/lib/curriculum/themes";
import type { Subject } from "@/lib/curriculum/types";

export default async function ClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ classNum: string }>;
  searchParams: Promise<{ stream?: string }>;
}) {
  const { classNum: rawClass } = await params;
  const { stream: rawStream } = await searchParams;

  const classNum = Number(rawClass);
  if (!isValidClass(classNum)) notFound();

  const stream = isStream(rawStream) ? rawStream : undefined;
  const band = getBand(classNum);
  const subjects = getSubjects(classNum, stream);

  /* ---- Classes 11-12 without a stream: choose a stream ---- */
  if (subjects === null) {
    return (
      <>
        <Navbar />
        <main id="main-content" className="mx-auto max-w-5xl px-6 py-14">
          <Link href="/learn" className="text-sm text-cyan-300 hover:underline">
            ← Change class
          </Link>
          <h1 className="font-display mt-4 text-4xl font-bold text-white">
            Class {classNum}: choose your stream
          </h1>
          <p className="mt-3 text-slate-400">
            Your stream decides which subjects you will see.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STREAMS.map((s) => {
              const theme = THEMES[s.theme];
              return (
                <Link
                  key={s.id}
                  href={`/learn/${classNum}?stream=${s.id}`}
                  className={`glass rounded-3xl p-6 transition hover:-translate-y-1.5 ${theme.border}`}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.gradient} text-3xl`}
                    aria-hidden="true"
                  >
                    {s.icon}
                  </div>
                  <h2 className="font-display mt-5 text-xl font-semibold text-white">
                    {s.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">{s.description}</p>
                </Link>
              );
            })}
          </div>
        </main>
        <Footer />
      </>
    );
  }

  /* ---- Subject cards (grouped when subjects have a group) ---- */
  const groups = new Map<string, Subject[]>();
  for (const subject of subjects) {
    const key = subject.group ?? "";
    groups.set(key, [...(groups.get(key) ?? []), subject]);
  }

  const streamName = STREAMS.find((s) => s.id === stream)?.name;
  const streamQuery = stream ? `?stream=${stream}` : "";

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-7xl px-6 py-14">
        <Link
          href={band === "senior" ? `/learn/${classNum}` : "/learn"}
          className="text-sm text-cyan-300 hover:underline"
        >
          ← {band === "senior" ? "Change stream" : "Change class"}
        </Link>
        <h1 className="font-display mt-4 text-4xl font-bold text-white">
          Class {classNum} subjects
        </h1>
        <p className="mt-3 text-slate-400">
          {BAND_LABELS[band]}
          {streamName ? ` · ${streamName}` : ""} · Pick a subject to begin.
        </p>

        {[...groups.entries()].map(([groupName, list]) => (
          <section key={groupName || "all"} className="mt-10">
            {groupName && (
              <h2 className="font-display mb-4 text-lg font-semibold text-slate-300">
                {groupName}
              </h2>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  href={`/learn/${classNum}/${subject.id}${streamQuery}`}
                />
              ))}
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
