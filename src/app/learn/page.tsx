import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

const bands = [
  {
    label: "Primary",
    range: "Classes 1–5",
    classes: [1, 2, 3, 4, 5],
    text: "Colourful and playful learning.",
    accent: "from-amber-400 to-pink-500",
    hover: "hover:border-amber-400/70",
    icon: "🎈",
  },
  {
    label: "Middle",
    range: "Classes 6–8",
    classes: [6, 7, 8],
    text: "Explore subjects with fun and focus.",
    accent: "from-emerald-400 to-cyan-500",
    hover: "hover:border-emerald-400/70",
    icon: "🧭",
  },
  {
    label: "Secondary",
    range: "Classes 9–10",
    classes: [9, 10],
    text: "Build strong board-exam foundations.",
    accent: "from-cyan-400 to-violet-500",
    hover: "hover:border-cyan-400/70",
    icon: "🚀",
  },
  {
    label: "Senior Secondary",
    range: "Classes 11–12",
    classes: [11, 12],
    text: "Choose a stream and go deep.",
    accent: "from-violet-400 to-fuchsia-500",
    hover: "hover:border-violet-400/70",
    icon: "🎓",
  },
];

export default function LearnPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-7xl px-6 py-14">
        <Reveal>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Which class are you <span className="text-gradient">in?</span>
          </h1>
          <p className="mt-3 max-w-xl text-slate-400">
            Pick your class and TA will show the right subjects for you.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {bands.map((band, i) => (
            <Reveal key={band.label} delay={i * 0.08}>
              <section className="glass relative h-full overflow-hidden rounded-3xl p-7">
                <div
                  aria-hidden="true"
                  className={`absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${band.accent} opacity-20 blur-3xl`}
                />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full bg-gradient-to-r ${band.accent} px-4 py-1 text-sm font-semibold text-slate-950`}
                    >
                      {band.range}
                    </span>
                    <span className="text-3xl" aria-hidden="true">
                      {band.icon}
                    </span>
                  </div>
                  <h2 className="font-display mt-5 text-2xl font-semibold text-white">
                    {band.label}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">{band.text}</p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {band.classes.map((c) => (
                      <Link
                        key={c}
                        href={`/learn/${c}`}
                        aria-label={`Class ${c}`}
                        className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-white/15 bg-slate-900/80 transition hover:-translate-y-1.5 hover:bg-slate-800 ${band.hover}`}
                      >
                        <span className="text-[10px] uppercase tracking-widest text-slate-400">
                          Class
                        </span>
                        <span className="font-display text-3xl font-bold text-white">
                          {c}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
