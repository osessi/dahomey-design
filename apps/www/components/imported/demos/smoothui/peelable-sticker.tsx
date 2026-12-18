"use client";

/**
 * Peelable Sticker demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PeelableSticker from "@/registry/dahomey/smoothui/peelable-sticker";
import Image from "next/image";
import { useState } from "react";
import { ExperimentCanvas } from "./_experiment-canvas";
import { ExperimentControls } from "./_experiment-controls";

export const fullCanvas = true;

export default function PeelableStickerDemo() {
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
        <PeelableSticker
          back={
            <div
              className="grid size-full place-items-center bg-card p-3 font-medium text-sm"
              aria-label="Photo back"
            >
              Aren
            </div>
          }
          backClassName="size-full rounded-sm"
          boundsRef={boundsRef}
          key={reset}
          label="Turn the photo over"
          sound={sound}
          tearable
        >
          <div className="relative h-36 w-36 rounded-sm bg-card p-1.5 pb-5 shadow-sm">
            <Image
              alt="Rendu 3D Dahomey : un orbe"
              className="size-full select-none object-cover"
              draggable={false}
              height={144}
              src="/demo-media/render-orb.webp"
              width={144}
            />
          </div>
        </PeelableSticker>
      )}
    </ExperimentCanvas>
  );
}
