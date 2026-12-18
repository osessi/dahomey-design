"use client";

/**
 * Neige qui tombe en profondeur demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Snowfall } from "@/registry/dahomey/fancyui-rama/snowfall/Snowfall";

export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="relative flex h-80 w-full max-w-2xl items-end overflow-hidden rounded-xl bg-surface-3 p-8">
        <Snowfall color="#c8ccd6" />
        <p className="relative text-2xl font-medium tracking-tight text-foreground">Soirée tranquille</p>
      </div>
    </div>
  );
}
