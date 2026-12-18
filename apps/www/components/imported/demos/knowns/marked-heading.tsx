"use client";

/**
 * Marked Heading demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MarkedHeading } from "@/registry/dahomey/knowns/marked-heading";

export default function Demo() {
  return (
    <div className="grid w-[560px] gap-3">
      <MarkedHeading>{"Déplacez [n'importe quelle fenêtre]{select}"}</MarkedHeading>
      <MarkedHeading>{"Calez-la sur [une moitié]{highlight}"}</MarkedHeading>
      <MarkedHeading>{"Annulez avec [une touche]{accent}"}</MarkedHeading>
      <MarkedHeading>{"Ne [perdez plus un onglet]{scribble}"}</MarkedHeading>
    </div>
  );
}
