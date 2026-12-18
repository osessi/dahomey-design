"use client";

/**
 * Verre dépoli aux ondulations souples demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrostedGlass } from "@/registry/dahomey/fancyui-rama/frosted-glass/FrostedGlass";

export default function Preview() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demo-media/photos/ganvie-lac.webp" alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 flex items-center justify-center p-8">
        <FrostedGlass className="w-full max-w-sm">
          <div className="p-6 text-[#1d1f18]">
            <p className="text-xs tracking-[0.2em] uppercase opacity-70">Lac Nokoué</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">Ganvié, la cité lacustre</p>
            <p className="mt-3 text-sm leading-relaxed opacity-80">Le paysage reste lisible derrière le verre, mais ses lignes ondulent doucement.</p>
          </div>
        </FrostedGlass>
      </div>
    </div>
  );
}
