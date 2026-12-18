"use client";

/**
 * ThrusterButton demo, from Evil Buttons (https://www.evilbuttons.com).
 * Evil Buttons by radiumcoders (Shadcn Labs). Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The thruster button as its docs preview shows it: it rests on the floor of the frame and flies to the cursor.
import { ThrusterButton } from "@/registry/dahomey/evilbuttons/thruster-button";

export default function ThrusterButtonDemo() {
  return (
    <div className="relative h-72 w-[520px]">
      <ThrusterButton>Décollage</ThrusterButton>
    </div>
  );
}
