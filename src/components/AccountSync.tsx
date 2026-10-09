"use client";

import { useEffect, useRef } from "react";
import { AUTH_EVENT } from "@/lib/auth/useUser";
import { importGuestProgress, pullProgress, setLoggedIn } from "@/lib/progress/sync";
import { loadProgress, resetProgress, saveProgress } from "@/lib/progress/storage";

/**
 * Invisible helper. When a student logs in, it brings their saved progress from the server
 * (or copies the guest progress into a brand-new account). When they log out, it clears
 * this browser's copy so the next person on a shared computer starts fresh.
 */
export default function AccountSync() {
  const lastUser = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function sync() {
      let user: { id: string } | null = null;
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        user = ((await res.json()) as { user: { id: string } | null }).user;
      } catch {
        return;
      }
      if (cancelled) return;

      if (!user) {
        setLoggedIn(false);
        if (lastUser.current) resetProgress();
        lastUser.current = null;
        return;
      }

      setLoggedIn(true);
      lastUser.current = user.id;
      const server = await pullProgress();
      if (!server || cancelled) return;
      const local = loadProgress();
      if (server.quizzesDone === 0 && local.quizzesDone > 0) {
        const imported = await importGuestProgress(local);
        saveProgress(imported ?? server);
      } else {
        saveProgress(server);
      }
    }

    void sync();
    window.addEventListener(AUTH_EVENT, sync);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_EVENT, sync);
    };
  }, []);

  return null;
}
