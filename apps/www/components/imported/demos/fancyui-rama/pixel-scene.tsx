"use client";

/**
 * Paysage en pixels vu à la loupe demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PixelScene } from "@/registry/dahomey/fancyui-rama/pixel-scene/PixelScene";

export default function Preview() {
  // The component never changes `night`: the page owns it. A click on the picture flips it, the button too.
  const [night, setNight] = useState(false);
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <PixelScene
        scene="alpine"
        night={night}
        onClick={() => setNight((n) => !n)}
        className="h-[340px] w-full max-w-3xl cursor-pointer rounded-xl text-foreground"
      >
        <div className="pointer-events-none absolute top-5 left-5 max-w-[460px] pr-5 sm:top-9 sm:left-9">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
            Carnet de saison · {night ? "Après la tombée du jour" : "Matin"}
          </p>
          <h3 className="mt-2 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">Première neige sur la crête</h3>
          <p className="mt-3 hidden max-w-sm text-sm leading-relaxed text-muted-foreground sm:block">
            Passez sur l'image pour la voir à la loupe. Cliquez n'importe où pour laisser tomber la nuit.
          </p>
          <button
            type="button"
            aria-pressed={night}
            className="pointer-events-auto mt-4 inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            onClick={(event) => {
              event.stopPropagation();
              setNight((n) => !n);
            }}
          >
            <span className={`size-2 rounded-full ${night ? "bg-primary" : "bg-foreground/30"}`} aria-hidden="true" />
            Nuit
          </button>
        </div>
      </PixelScene>
    </div>
  );
}
