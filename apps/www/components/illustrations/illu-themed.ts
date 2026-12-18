"use client";

import { useEffect, useState } from "react";

export const COLOR_OPTIONS = [
  { value: "original", label: "Originales", title: "Les couleurs de l'illustrateur" },
  { value: "theme", label: "Thème", title: "L'accent d'Open Doodles aux couleurs du thème" },
] as const;

const THEMED_KEY = "dahomey-illu-themed";

/** Theme colours on or off, kept for the visit: the catalogue and the illustration pages share it. */
export function useIlluThemed(): [boolean, (themed: boolean) => void] {
  const [themed, setThemed] = useState(false);
  useEffect(() => {
    try {
      setThemed(sessionStorage.getItem(THEMED_KEY) === "1"); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the browser after hydration
    } catch {
      // Storage refused: the original colours.
    }
  }, []);
  const update = (next: boolean) => {
    setThemed(next);
    try {
      sessionStorage.setItem(THEMED_KEY, next ? "1" : "0");
    } catch {
      // Private mode: the choice lasts for the page.
    }
  };
  return [themed, update];
}
