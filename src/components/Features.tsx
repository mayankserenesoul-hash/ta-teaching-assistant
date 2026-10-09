import Reveal from "@/components/Reveal";

const features = [
  {
    icon: "🤖",
    title: "AI Tutor",
    text: "Ask anything and get explanations matched to your class, subject and level, with follow-up questions welcome.",
    wide: true,
  },
  {
    icon: "🎯",
    title: "Personalized Learning",
    text: "Quizzes, revision and study plans built around the topic you choose.",
  },
  {
    icon: "🏫",
    title: "Classes 1–12",
    text: "Primary, Middle, Secondary and Senior Secondary, each with its own subjects and streams.",
  },
  {
    icon: "🎮",
    title: "Gamified Learning",
    text: "Earn XP, gems, hearts, streaks and badges. Take on boss challenges and unlock avatar items.",
    wide: true,
  },
  {
    icon: "📈",
    title: "Adaptive Learning",
    text: "Struggle with a concept and TA simplifies it. Do well and the challenge grows, based on your real results.",
    wide: true,
  },
  {
    icon: "🌌",
    title: "Subject Worlds",
    text: "A laboratory for Science, an explorer's archive for History, a cyber grid for Computer Science.",
  },
  {
    icon: "🧭",
    title: "Progress Tracking",
    text: "Your level, streak, weak areas and history on one clear dashboard.",
  },
];

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20">
      <Reveal>
        <h2 className="font-display text-center text-3xl font-bold text-white sm:text-5xl">
          Everything you need to{" "}
          <span className="text-gradient">master every subject</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-slate-400">
          One platform that explains, tests, rewards and adapts.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-4">
        {features.map((f, i) => (
          <Reveal
            key={f.title}
            delay={(i % 4) * 0.08}
            className={f.wide ? "md:col-span-2" : "md:col-span-1"}
          >
            <article className="glass group h-full rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 hover:border-cyan-400/40">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/25 to-violet-500/25 text-3xl transition group-hover:scale-110"
                aria-hidden="true"
              >
                {f.icon}
              </div>
              <h3 className="font-display mt-5 text-xl font-semibold text-white">
                {f.title}
              </h3>
              <p className="mt-2 leading-relaxed text-slate-400">{f.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
