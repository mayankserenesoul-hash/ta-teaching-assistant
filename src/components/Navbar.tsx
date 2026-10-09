import Link from "next/link";
import SettingsMenu from "@/components/SettingsMenu";
import XpChip from "@/components/XpChip";

const navLink =
  "rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5"
      >
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="font-display flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 to-violet-500 text-lg font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.45)]">
            TA
          </span>
          <span className="font-display hidden text-lg font-semibold text-white lg:block">
            Teaching Assistant
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/#features" className={`${navLink} hidden lg:block`}>
            Features
          </Link>
          <Link href="/ask" className={navLink}>
            Ask TA
          </Link>
          <Link href="/demo" className={`${navLink} hidden sm:block`}>
            Demo Mode
          </Link>

          {/* Separate links and buttons, side by side. Never nest one inside another. */}
          <XpChip />
          <SettingsMenu />
          <Link
            href="/learn"
            className="btn-primary ml-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm"
          >
            Start Learning
          </Link>
        </div>
      </nav>
    </header>
  );
}
