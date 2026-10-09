import Link from "next/link";
import { THEMES } from "@/lib/curriculum/themes";
import type { Subject } from "@/lib/curriculum/types";

export default function SubjectCard({
  subject,
  href,
}: {
  subject: Subject;
  href: string;
}) {
  const theme = THEMES[subject.theme];

  return (
    <Link
      href={href}
      className={`group glass relative overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 ${theme.border}`}
    >
      {/* Glow in the subject's own colour */}
      <div
        aria-hidden="true"
        className={`absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gradient-to-br ${theme.gradient} opacity-20 blur-2xl transition duration-300 group-hover:opacity-45`}
      />

      <div className="relative">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.gradient} text-2xl font-bold text-slate-950 shadow-lg`}
          aria-hidden="true"
        >
          {subject.icon}
        </div>
        <h3 className="font-display mt-5 text-xl font-semibold text-white">
          {subject.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {subject.description}
        </p>
        <p
          className={`mt-4 text-xs font-medium uppercase tracking-wider ${theme.text}`}
        >
          {theme.world}
        </p>
        <p className="mt-4 text-sm font-semibold text-white">
          Open subject{" "}
          <span className="inline-block transition group-hover:translate-x-1">
            →
          </span>
        </p>
      </div>
    </Link>
  );
}
