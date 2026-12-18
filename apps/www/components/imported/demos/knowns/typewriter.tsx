"use client";

/**
 * Typewriter demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Typewriter } from "@/registry/dahomey/knowns/text-animation/typewriter";

export default function Demo() {
  return (
    <div className="grid w-[460px] gap-5">
      <p className="text-2xl font-semibold tracking-tight">
        <Typewriter script={["Des agnets", { pause: 300 }, { back: 4 }, "ents qui relisent leur propre travail."]} loop startComplete />
      </p>
      <div className="flex h-11 items-center rounded-xl bg-card px-4 text-sm text-muted-foreground">
        <Typewriter phrases={["Résume cette demande de fusion", "Trouve les tests instables", "Rédige les notes de version"]} startComplete />
      </div>
    </div>
  );
}
