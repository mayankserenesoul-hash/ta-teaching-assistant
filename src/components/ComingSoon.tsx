import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Honest placeholder for pages that are built in a later step.
 * It clearly says the feature is not ready, instead of pretending.
 */
export default function ComingSoon({
  title,
  step,
  children,
}: {
  title: string;
  step: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="glass inline-block rounded-full px-4 py-1.5 text-sm text-cyan-200">
          Coming in {step}
        </p>
        <h1 className="font-display mt-6 text-4xl font-bold text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-slate-400">
          This page is not built yet. It is part of the plan and will be added
          in {step}.
        </p>
        {children}
        <Link href="/" className="btn-ghost mt-10 inline-block rounded-xl px-6 py-3">
          ← Back to home
        </Link>
      </main>
      <Footer />
    </>
  );
}
