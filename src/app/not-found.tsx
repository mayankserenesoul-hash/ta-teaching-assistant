import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-2xl px-6 py-28 text-center">
        <p className="font-display text-7xl font-bold text-gradient">404</p>
        <h1 className="font-display mt-4 text-3xl font-bold text-white">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-slate-400">
          The page may have moved, or the address may have a typo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-primary rounded-xl px-6 py-3">
            Go home
          </Link>
          <Link href="/learn" className="btn-ghost rounded-xl px-6 py-3">
            Choose a class
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
