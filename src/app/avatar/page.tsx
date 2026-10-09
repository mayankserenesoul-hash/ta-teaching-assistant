import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AvatarCreator from "@/components/AvatarCreator";
import { THEMES } from "@/lib/curriculum/themes";
import type { ThemeId } from "@/lib/curriculum/types";

/** Only allow going back to a page inside TA (never to another website). */
function safeNext(value: string | undefined): string {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/learn";
}

function safeTheme(value: string | undefined): ThemeId | undefined {
  return value && Object.hasOwn(THEMES, value) ? (value as ThemeId) : undefined;
}

export default async function AvatarPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; theme?: string }>;
}) {
  const { next, theme } = await searchParams;

  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-6xl px-6 py-14">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Create your <span className="text-gradient">avatar</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-400">
          This is optional. Build your learning buddy, or skip it and change it
          any time.
        </p>
        <AvatarCreator nextHref={safeNext(next)} theme={safeTheme(theme)} />
      </main>
      <Footer />
    </>
  );
}
