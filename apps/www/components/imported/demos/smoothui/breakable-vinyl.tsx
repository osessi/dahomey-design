"use client";

/**
 * Breakable Vinyl demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import BreakableVinyl from "@/registry/dahomey/smoothui/breakable-vinyl";
import { useState } from "react";
import { ExperimentCanvas } from "./_experiment-canvas";
import { ExperimentControls } from "./_experiment-controls";

export const fullCanvas = true;

export default function BreakableVinylDemo() {
  const [sound, setSound] = useState(false);
  const [reset, setReset] = useState(0);
  return (
    <ExperimentCanvas
      controls={
        <ExperimentControls
          onReset={() => setReset((current) => current + 1)}
          onSoundChange={setSound}
          sound={sound}
        />
      }
    >
      {(boundsRef) => (
        <BreakableVinyl
          alt="Rendu 3D Dahomey : un microphone"
          className="w-28 sm:w-36"
          cover="/demo-media/render-microphone.webp"
          boundsRef={boundsRef}
          key={reset}
          sound={sound}
          turn={-8}
        />
      )}
    </ExperimentCanvas>
  );
}
