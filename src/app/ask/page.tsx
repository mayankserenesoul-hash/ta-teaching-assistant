import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AskTA from "@/components/AskTA";

export default function AskPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-6xl px-6 py-14">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Ask <span className="text-gradient">TA</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-400">
          Tell TA your class, subject and topic, then ask anything. Follow-up
          questions are welcome.
        </p>
        <div className="mt-10">
          <AskTA />
        </div>
      </main>
      <Footer />
    </>
  );
}
