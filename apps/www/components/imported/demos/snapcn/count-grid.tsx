"use client";

/**
 * Count Grid demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { CountGrid as Composition } from "@/registry/dahomey/snapcn/count-grid";

const props = {
    "from": "5",
    "to": "500",
    "noun": "films",
    "cards": [
      "/demo-media/photos/ganvie-lac.webp",
      "/demo-media/photos/ouidah-fresque.webp",
      "/demo-media/photos/kente-motifs.webp",
      "/demo-media/photos/cotonou-plage.webp",
      "/demo-media/photos/abomey-bougainvillier.webp",
      "/demo-media/photos/ganvie-pirogue.webp",
      "/demo-media/photos/kente-metier.webp",
      "/demo-media/photos/ouidah-tata.webp",
      "/demo-media/photos/cotonou-fleurs.webp",
      "/demo-media/photos/ganvie-maison.webp",
      "/demo-media/photos/kente-bandes.webp",
      "/demo-media/photos/ouidah-boutique.webp"
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={47} fps={30} settleFrame={46} modeProp="mode" themeProps={{"background":"background","inkFrom":"primary","inkTo":"primary"}} title="Grille de vignettes et compteur" />;
}
