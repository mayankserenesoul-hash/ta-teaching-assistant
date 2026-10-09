"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const orbitSubjects = [
  { icon: "🧪", label: "Science" },
  { icon: "📜", label: "History" },
  { icon: "🌍", label: "Geography" },
  { icon: "➗", label: "Mathematics" },
  { icon: "💻", label: "Computer Science" },
  { icon: "📚", label: "English" },
];

const stats = [
  { value: "12", label: "Classes" },
  { value: "4", label: "Learning stages" },
  { value: "12", label: "Ways to learn" },
];

function OrbitVisual() {
  const reduce = useReducedMotion();
  const spin = { duration: 40, repeat: Infinity, ease: "linear" as const };

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-md"
      role="img"
      aria-label="Subject icons orbiting the TA logo"
    >
      <div className="absolute inset-8 rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-600/30 blur-3xl" />
      <div className="absolute inset-[8%] rounded-full border border-dashed border-white/20" />
      <div className="absolute inset-[26%] rounded-full border border-white/10" />

      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={spin}
      >
        {orbitSubjects.map((s, i) => {
          const angle = (i / orbitSubjects.length) * 2 * Math.PI;
          const left = (50 + Math.cos(angle) * 42).toFixed(2);
          const top = (50 + Math.sin(angle) * 42).toFixed(2);
          return (
            <div
              key={s.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <motion.div
                animate={reduce ? undefined : { rotate: -360 }}
                transition={spin}
                className="glass flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                title={s.label}
              >
                <span aria-hidden="true">{s.icon}</span>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      <motion.div
        className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-violet-500 shadow-[0_0_70px_rgba(34,211,238,0.55)]"
        animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="font-display text-5xl font-bold text-slate-950">
          TA
        </span>
      </motion.div>

      {/* Floating reward chips (decorative only; the real XP system comes later) */}
      <div
        aria-hidden="true"
        className="glass animate-float absolute -left-2 top-6 rounded-xl px-3 py-2 text-sm font-semibold text-cyan-300"
      >
        ⚡ +20 XP
      </div>
      <div
        aria-hidden="true"
        className="glass animate-float absolute -right-2 bottom-10 rounded-xl px-3 py-2 text-sm font-semibold text-amber-300"
        style={{ animationDelay: "2s" }}
      >
        🔥 7 day streak
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-2 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-cyan-200">
            <span
              className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
              aria-hidden="true"
            />
            AI-powered learning · Classes 1–12
          </p>

          <h1 className="font-display text-7xl font-bold tracking-tight text-white sm:text-8xl">
            TA
          </h1>
          <h2 className="font-display mt-2 text-2xl font-semibold text-slate-300 sm:text-3xl">
            Teaching Assistant
          </h2>
          <p className="font-display text-gradient mt-6 text-xl font-semibold leading-snug sm:text-2xl">
            Learn your way. Understand anything. Master every subject.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/learn" className="btn-primary rounded-xl px-7 py-3.5">
              Start Learning
            </Link>
            <Link href="/ask" className="btn-ghost rounded-xl px-7 py-3.5">
              Ask TA
            </Link>
            <Link
              href="/demo"
              className="rounded-xl border border-violet-400/40 px-7 py-3.5 font-semibold text-violet-300 transition hover:-translate-y-0.5 hover:bg-violet-400/10"
            >
              Demo Mode
            </Link>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-display block text-3xl font-bold text-white">
                    {s.value}
                  </span>
                  <span className="text-sm text-slate-400">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <OrbitVisual />
        </motion.div>
      </div>
    </section>
  );
}
