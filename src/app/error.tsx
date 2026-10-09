"use client";

import Link from "next/link";

/** Friendly page shown if something unexpected breaks. Students never see raw errors. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-6 py-28 text-center">
      <p className="text-5xl" aria-hidden="true">
        🛠️
      </p>
      <h1 className="font-display mt-4 text-3xl font-bold text-white">
        Something went wrong
      </h1>
      <p className="mt-3 text-slate-400">
        TA hit a problem loading this page. Please try again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="btn-primary rounded-xl px-6 py-3"
        >
          Try again
        </button>
        <Link href="/" className="btn-ghost rounded-xl px-6 py-3">
          Go home
        </Link>
      </div>
    </main>
  );
}
