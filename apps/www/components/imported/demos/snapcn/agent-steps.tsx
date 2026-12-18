"use client";

/**
 * Agent Steps demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { AgentSteps as Composition } from "@/registry/dahomey/snapcn/agent-steps";

const props = {
    "query": "Une vidéo de lancement de 30 secondes pour un tableau de bord de ventes",
    "result": "900 images rendues",
    "steps": [
      {
        "running": "Recherche dans le registre…",
        "done": "Registre parcouru",
        "icon": "globe",
        "hold": 0.67
      },
      {
        "running": "Composants « tableau de bord » en cours…",
        "done": "6 composants trouvés",
        "hold": 0.52
      },
      {
        "running": "Lecture de la documentation…",
        "done": "4 fiches lues",
        "icon": "globe",
        "hold": 0.4
      },
      {
        "running": "Vérification des réglages…",
        "done": "Réglages vérifiés",
        "hold": 0.27
      },
      {
        "running": "Montage de la chronologie…",
        "done": "9 scènes calées",
        "hold": 0.35
      },
      {
        "running": "Rendu des images…",
        "done": "Images rendues"
      }
    ]
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={160} fps={30} settleFrame={142} themeProps={{"glowColor":"background"}} title="Étapes d'un agent qui travaille" />;
}
