"use client";

/**
 * Flickering Grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FlickeringGrid } from "@/registry/dahomey/knowns/blocks/backgrounds/flickering-grid";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <FlickeringGrid focus="center" className="h-[520px] w-full">
      <Stage title="Une grille qui scintille" lead="De petits carrés qui s'allument quelques-uns à la fois, sous un plafond bas." />
    </FlickeringGrid>
  );
}
