"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, SETTINGS_EVENT, type Settings } from "./storage";

export function useSettings(): Settings {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const update = () => setSettings(loadSettings());
    update();
    window.addEventListener(SETTINGS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return settings;
}
