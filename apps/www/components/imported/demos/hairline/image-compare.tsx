"use client";

/**
 * Image compare demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: one CC0 photograph (Ganvié, Wikimedia Commons), as shot and after grading.
import { ImageCompare } from "@/registry/dahomey/hairline/image-compare";

export default function Demo() {
  return (
    <div className="w-[560px] max-w-full">
      <ImageCompare
        before={{ src: "/demo-media/photos/ganvie-pirogue-brut.webp", alt: "Pirogue à Ganvié, photo brute, couleurs ternes" }}
        after={{ src: "/demo-media/photos/ganvie-pirogue-retouche.webp", alt: "La même photo après étalonnage, couleurs vives" }}
        beforeLabel="Brut"
        afterLabel="Étalonné"
        aspectRatio={16 / 9}
      />
    </div>
  );
}
