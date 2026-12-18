"use client";

/**
 * Logo cloud demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LogoCloud } from "@/registry/dahomey/knowns/blocks/marketing/logo-cloud";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <LogoCloud title="Ils font confiance à nos agents" logos={[{ name: "Atlantique Fret" }, { name: "Ganvié Tours" }, { name: "Coton Bénin" }, { name: "Banque du Golfe" }, { name: "Porto-Novo Imprim" }, { name: "Marché Dantokpa" }]} />
    </div>
  );
}
