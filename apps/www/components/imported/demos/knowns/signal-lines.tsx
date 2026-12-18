"use client";

/**
 * Signal Lines demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SignalLines } from "@/registry/dahomey/knowns/blocks/backgrounds/signal-lines";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <SignalLines focus="center" className="h-[520px] w-full" pulseColor="primary" intensity={1.5} mask="edges">
      <Stage title="Le trafic de vos agents" lead="Des pistes routées où passent des impulsions, comme des appels entre agents." />
    </SignalLines>
  );
}
