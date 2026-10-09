import DemoTour from "@/components/DemoTour";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Demo Mode — TA",
  description: "A 2-minute guided tour of TA. Sample content is clearly labelled; the Ask TA step uses the real AI.",
};

export default function DemoPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="px-6 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Demo <span className="text-gradient">Mode</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Take a quick guided tour of how TA works, in about two minutes.
          </p>
        </div>
        <div className="mt-10">
          <DemoTour />
        </div>
      </main>
      <Footer />
    </>
  );
}
