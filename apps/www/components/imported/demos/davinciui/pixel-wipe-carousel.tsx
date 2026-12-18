"use client";

/**
 * Carrousel à transition en pixels demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PixelWipeCarousel } from "@/registry/dahomey/davinciui/pixel-wipe-carousel";

// DavinciUI's demo with Dahomey's photos: each slide arrives through a pixel wipe.
const slides = [
  { src: "/demo-media/photos/ganvie-pirogue.webp", alt: "Une pirogue à Ganvié" },
  { src: "/demo-media/photos/kente-tafi.webp", alt: "Un pagne kenté de Tafi" },
  { src: "/demo-media/photos/ouidah-boutique.webp", alt: "Une boutique à Ouidah" },
  { src: "/demo-media/photos/cotonou-fleurs.webp", alt: "Des fleurs à Cotonou" },
];

export default function Preview() {
  return (
    <div className="mx-auto h-[560px] w-[960px]">
      <PixelWipeCarousel slides={slides} interval={2600} label="LAGUNE" caption="pour la revue Atelier" className="h-full w-full" />
    </div>
  );
}
