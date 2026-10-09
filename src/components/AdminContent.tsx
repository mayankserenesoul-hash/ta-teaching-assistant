import { getSubjects } from "@/lib/curriculum/data";
import type { Stream } from "@/lib/curriculum/types";
import { DEMO_PATH, DEMO_QUIZ } from "@/lib/demo/content";
import { MODES } from "@/lib/modes";

const STREAM_IDS: Stream[] = ["science", "commerce", "arts"];

function countFor(classNum: number): { subjects: number; topics: number } {
  const lists =
    classNum >= 11
      ? STREAM_IDS.map((s) => getSubjects(classNum, s) ?? [])
      : [getSubjects(classNum) ?? []];
  const all = lists.flat();
  return { subjects: all.length, topics: all.reduce((sum, s) => sum + s.topics.length, 0) };
}

/** Read-only overview. Curriculum and demo content live in the code, so this page only shows them. */
export default function AdminContent() {
  const rows = Array.from({ length: 12 }, (_, i) => ({ classNum: i + 1, ...countFor(i + 1) }));
  const liveModes = MODES.filter((m) => m.live).length;

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Content overview</h2>
      <p className="mt-1 text-sm text-slate-400">
        Read-only. The curriculum lives in <code>src/lib/curriculum/data.ts</code> and the demo in <code>src/lib/demo/content.ts</code>. Edit those files to change them.
        Quiz questions are written by the AI when a student asks, so there is no saved question bank.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Subjects and starter topics per class</caption>
          <thead className="text-slate-400">
            <tr>
              <th scope="col" className="py-1 pr-4">Class</th>
              <th scope="col" className="py-1 pr-4">Subjects</th>
              <th scope="col" className="py-1">Starter topics</th>
            </tr>
          </thead>
          <tbody className="text-white">
            {rows.map((r) => (
              <tr key={r.classNum} className="border-t border-white/10">
                <td className="py-1.5 pr-4">{r.classNum}{r.classNum >= 11 ? " (all streams)" : ""}</td>
                <td className="py-1.5 pr-4">{r.subjects}</td>
                <td className="py-1.5">{r.topics}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 space-y-1 text-sm text-slate-300">
        <li>Learning modes live: <strong className="text-white">{liveModes}</strong> of {MODES.length}</li>
        <li>
          Demo Mode: <strong className="text-white">{DEMO_PATH.topic}</strong> (Class {DEMO_PATH.classNum} {DEMO_PATH.subject}), {DEMO_QUIZ.length} sample questions
        </li>
      </ul>
    </section>
  );
}
