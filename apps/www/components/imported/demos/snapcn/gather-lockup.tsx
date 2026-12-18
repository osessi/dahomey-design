"use client";

/**
 * Gather Lockup demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer, ROSETTE_LOGO } from "./snapcn-player";
import { GatherLockup as Composition } from "@/registry/dahomey/snapcn/gather-lockup";

const props = {
    "wordmark": "Lagune",
    "lines": [
      [
        "Tournez"
      ],
      [
        "votre",
        "démo"
      ],
      [
        "en",
        "code"
      ]
    ],
    "captions": [
      "Film de lancement",
      "Démo produit",
      "Nouveauté",
      "Journal",
      "Tarifs",
      "Fondatrice",
      "Générique"
    ],
    "logo": ROSETTE_LOGO,
    "images": [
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
      "/demo-media/photos/ouidah-boutique.webp",
      "/demo-media/photos/ganvie-mangrove.webp",
      "/demo-media/photos/kente-palmier.webp",
      "/demo-media/photos/pervenche.webp"
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={60} fps={24} settleFrame={33} title="Logo qui rassemble un mur d'images" />;
}
