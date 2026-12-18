"use client";

/**
 * Guirlande d'ampoules qui s'allument en vague demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StringLights } from "@/registry/dahomey/fancyui-rama/string-lights/StringLights";

export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-xl bg-surface-2 px-6 pt-4 pb-10 text-foreground">
        <StringLights />
        <p className="mt-8 text-center text-sm text-muted-foreground">Ampoules blanc chaud, une lente vague de lumière.</p>
      </div>
    </div>
  );
}
