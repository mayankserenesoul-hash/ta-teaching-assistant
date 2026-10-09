import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DashboardView from "@/components/DashboardView";

export const metadata: Metadata = { title: "My Progress — TA" };

export default function DashboardPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-5xl px-6 py-14">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          My <span className="text-gradient">Progress</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-400">
          Your level, streak, daily missions and badges.
        </p>
        <div className="mt-10">
          <DashboardView />
        </div>
      </main>
      <Footer />
    </>
  );
}
