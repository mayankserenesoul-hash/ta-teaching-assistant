import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AvatarPanel from "@/components/AvatarPanel";
import { getSubject, isStream, isValidClass } from "@/lib/curriculum/data";
import { modeLink, subjectLink } from "@/lib/curriculum/links";
import { THEMES } from "@/lib/curriculum/themes";
import { MODES, type LearningMode } from "@/lib/modes";

function ModeCard({
  mode,
  gradient,
  href,
}: {
  mode: LearningMode;
  gradient: string;
  href?: string;
}) {
  const body = (
    <>
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-2xl`}
        aria-hidden="true"
      >
        {mode.icon}
      </div>
      <h3 className="font-display mt-4 text-lg font-semibold text-white">
        {mode.name}
      </h3>
      <p className="mt-1 text-sm text-slate-400">{mode.description}</p>
      {href ? (
        <p className="mt-4 inline-block rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          Live AI · Open →
        </p>
      ) : (
        <p className="mt-4 inline-block rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
          Coming in {mode.availableIn}
        </p>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="glass block rounded-3xl p-5 transition hover:-translate-y-1.5 hover:border-emerald-400/50"
      >
        {body}
      </Link>
    );
  }
  return <article className="glass rounded-3xl p-5">{body}</article>;
}

export default async function ModePage({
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

  // No topic chosen yet? Send the student back to pick one.
  const topic = rawTopic?.trim().slice(0, 200);
  if (!topic) redirect(subjectLink(classNum, subject.id, stream));

  const theme = THEMES[subject.theme];
  const here = modeLink(classNum, subject.id, stream, topic);
  const avatarHref = `/avatar?theme=${subject.theme}&next=${encodeURIComponent(here)}`;

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-6xl px-6 py-14">
        <Link
          href={subjectLink(classNum, subject.id, stream)}
          className="text-sm text-cyan-300 hover:underline"
        >
          ← Change topic
        </Link>

        <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1fr_340px]">
          <div className="flex items-center gap-5">
            <div
              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br ${theme.gradient} text-4xl font-bold text-slate-950 shadow-lg`}
              aria-hidden="true"
            >
              {subject.icon}
            </div>
            <div className="min-w-0">
              <p className={`text-sm font-medium ${theme.text}`}>
                Class {classNum} · {subject.name} · {theme.world}
              </p>
              <h1 className="font-display mt-1 break-words text-3xl font-bold text-white sm:text-4xl">
                {topic}
              </h1>
            </div>
          </div>

          <AvatarPanel href={avatarHref} />
        </div>

        <section className="mt-14">
          <h2 className="font-display text-3xl font-bold text-white">
            What do you want to <span className="text-gradient">do?</span>
          </h2>
          <p className="mt-2 max-w-2xl text-slate-400">
            12 ways to learn this topic. Green cards work now. The others switch
            on one by one as we build them.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MODES.map((mode) => (
              <ModeCard
                key={mode.id}
                mode={mode}
                gradient={theme.gradient}
                href={
                  mode.live && mode.slug
                    ? modeLink(classNum, subject.id, stream, topic, mode.slug)
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
