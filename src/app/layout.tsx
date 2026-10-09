import type { Metadata } from "next";
import { Sora, Inter } from "next/font/google";
import Backdrop from "@/components/Backdrop";
import AccountSync from "@/components/AccountSync";
import RewardToast from "@/components/RewardToast";
import "./globals.css";

const display = Sora({ subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "TA — Teaching Assistant",
  description:
    "Learn your way. Understand anything. Master every subject. AI-powered learning for Classes 1–12.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-slate-900"
        >
          Skip to main content
        </a>
        <Backdrop />
        {children}
        <AccountSync />
        <RewardToast />
      </body>
    </html>
  );
}
