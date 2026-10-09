"use client";

import { useEffect, useState } from "react";
import type { Progress } from "./model";
import { loadProgress, PROGRESS_EVENT } from "./storage";

/** Returns the saved progress, or null for the first moment while the page loads. */
export function useProgress(): Progress | null {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    const update = () => setProgress(loadProgress());
    update();
    window.addEventListener(PROGRESS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return progress;
}
