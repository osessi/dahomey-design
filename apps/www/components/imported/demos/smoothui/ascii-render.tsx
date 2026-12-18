"use client";

/**
 * Ascii Render demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AsciiRender from "@/registry/dahomey/smoothui/ascii-render";
import { useState } from "react";

const IMAGE = "/bots3d/drone.png";

export default function AsciiRenderDemo() {
  const [mode, setMode] = useState<"mono" | "source">("mono");
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="grid size-56 place-items-center overflow-hidden">
        <AsciiRender alt="Rendu 3D Dahomey : un bot drone, dessiné en glyphes" className="max-h-full max-w-full" color={mode} columns={56} fontSize={5} source={{ src: IMAGE, type: "image" }} />
      </div>
      <button className="rounded-md bg-surface-2 px-3 py-1.5 font-mono text-xs text-muted-foreground" onClick={() => setMode(mode === "mono" ? "source" : "mono")} type="button">
        {mode === "mono" ? "Couleurs de l'image" : "Monochrome"}
      </button>
    </div>
  );
}
