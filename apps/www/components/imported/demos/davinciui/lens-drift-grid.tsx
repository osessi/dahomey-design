"use client";

/**
 * Mur d'images en lentille demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LensDriftGrid } from "@/registry/dahomey/davinciui/lens-drift-grid";
import { useSiteMode } from "./preloader-stage";

// DavinciUI's demo with Dahomey's photos: drag the wall, it bends like a lens.
const photos = ["ganvie-lac", "kente-metier", "ouidah-fresque", "ganvie-pirogue", "cotonou-plage", "abomey-bougainvillier", "kente-motifs", "ouidah-tata", "ganvie-mangrove", "kente-bandes", "ouidah-boutique", "cotonou-fleurs", "kente-palmier", "ganvie-restaurant", "kente-variete", "pervenche"];
const items = photos.map((name) => ({ image: `/demo-media/photos/${name}.webp`, alt: name.replace(/-/g, " "), title: name.split("-")[0].replace(/^./, (c) => c.toUpperCase()) }));

export default function Preview() {
  return (
    <div className="mx-auto h-[560px] w-[960px]">
      <LensDriftGrid items={items} theme={useSiteMode()} autoDrift className="h-full w-full" />
    </div>
  );
}
