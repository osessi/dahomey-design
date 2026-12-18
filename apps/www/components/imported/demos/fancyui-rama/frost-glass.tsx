"use client";

/**
 * Vitre qui givre depuis les bords demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrostGlass } from "@/registry/dahomey/fancyui-rama/frost-glass/FrostGlass";

export default function Preview() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demo-media/photos/ganvie-lac.webp" alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 flex items-center justify-center p-8">
        <FrostGlass className="h-full w-full max-w-xl rounded-2xl">
          <div className="flex h-full items-center justify-center p-6">
            <div className="rounded-lg bg-black/55 px-4 py-3 text-center text-white">
              <p className="text-xs tracking-[0.2em] uppercase opacity-80">Ganvié, au petit matin</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">Passez le pointeur sur le givre</p>
            </div>
          </div>
        </FrostGlass>
      </div>
    </div>
  );
}
