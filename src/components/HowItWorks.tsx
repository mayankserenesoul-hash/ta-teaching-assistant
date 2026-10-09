import Reveal from "@/components/Reveal";

const steps = [
  { n: "1", title: "Pick your class", text: "From Class 1 to Class 12." },
  { n: "2", title: "Choose a subject", text: "Each one has its own world." },
  { n: "3", title: "Select a topic", text: "Popular topics, or type your own." },
  { n: "4", title: "Learn your way", text: "Quiz, revise, ask TA and more." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <Reveal>
        <h2 className="font-display text-center text-3xl font-bold text-white sm:text-4xl">
          How it works
        </h2>
      </Reveal>

      <ol className="mt-12 grid gap-5 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.n}>
            <Reveal delay={i * 0.1} className="h-full">
              <div className="glass h-full rounded-3xl p-6">
                <span className="font-display flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 text-lg font-bold text-slate-950">
                  {s.n}
                </span>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-slate-400">{s.text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
