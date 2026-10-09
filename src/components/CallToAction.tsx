import Link from "next/link";
import Reveal from "@/components/Reveal";

export default function CallToAction() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <Reveal>
        <div className="glass relative overflow-hidden rounded-[2rem] p-10 text-center sm:p-14">
          <div
            aria-hidden="true"
            className="absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-400/30 to-violet-500/30 blur-3xl"
          />
          <h2 className="font-display relative text-3xl font-bold text-white sm:text-4xl">
            Ready to learn your way?
          </h2>
          <p className="relative mt-3 text-slate-400">
            No account needed. Start as a guest in seconds.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/learn" className="btn-primary rounded-xl px-8 py-3.5">
              Start Learning
            </Link>
            <Link href="/demo" className="btn-ghost rounded-xl px-8 py-3.5">
              Watch the Demo
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
