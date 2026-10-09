import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AccountPanel from "@/components/AccountPanel";

export const metadata: Metadata = { title: "My Account — TA" };

export default function AccountPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto max-w-xl px-6 py-14">
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          My <span className="text-gradient">Account</span>
        </h1>
        <p className="mt-3 text-slate-400">
          Optional. An account keeps your progress safe and puts you on the leaderboard.
        </p>
        <div className="mt-10">
          <AccountPanel />
        </div>
      </main>
      <Footer />
    </>
  );
}
