"use client";

/**
 * Interrupteur jour et nuit en soleil de pixels demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { SunSwitch } from "@/registry/dahomey/fancyui-rama/sun-switch/SunSwitch";

type Palette = readonly [string, string, string, string];

// One flat colour, the theme's primary, in place of the source's yellow-to-pink sun.
function themeSun(): Palette {
  const primary = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#c4521a";
  return [primary, primary, primary, primary];
}

export default function Preview() {
  // The wave stays inside the card and leaves the page theme alone.
  const [card, setCard] = useState<HTMLElement | null>(null);
  const [day, setDay] = useState(true);
  const [sun, setSun] = useState<Palette>(["#c4521a", "#c4521a", "#c4521a", "#c4521a"]);
  useEffect(() => {
    setSun(themeSun());
    const watch = new MutationObserver(() => setSun(themeSun()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => watch.disconnect();
  }, []);
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <article
        ref={setCard}
        className={`relative w-full max-w-sm overflow-hidden rounded-xl p-6 ${day ? "bg-[#fbf8f2] text-[#1d1f18]" : "bg-[#151610] text-[#f5f6f0]"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase opacity-60">À lire</p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight">Les marées, annotées</h3>
          </div>
          <SunSwitch
            key={sun[0]}
            palette={sun}
            checked={day}
            onCheckedChange={setDay}
            mode="contained"
            scope={card}
            radius={8}
            lensRadius={5}
            label="Lecture de jour"
            className="-mt-1 shrink-0"
          />
        </div>
        <p className="mt-5 text-sm leading-relaxed opacity-70">
          Douze courts chapitres sur la lune, le port et l'heure où rentrent les pirogues. Passez la carte en
          lecture de nuit ; le reste de la page garde son thème.
        </p>
        <p className="mt-5 font-mono text-xs opacity-60">{day ? "Lecture de jour" : "Lecture de nuit"} · 38 min restantes</p>
      </article>
    </div>
  );
}
