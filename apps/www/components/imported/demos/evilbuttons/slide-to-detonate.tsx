"use client";

/**
 * SlideToDetonate demo, from Evil Buttons (https://www.evilbuttons.com).
 * Evil Buttons by radiumcoders (Shadcn Labs). Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Slide to detonate as its docs preview shows it: drag the handle all the way.
import { SlideToDetonate } from "@/registry/dahomey/evilbuttons/slide-to-detonate";

export default function SlideToDetonateDemo() {
  return <SlideToDetonate>Glisser pour déclencher</SlideToDetonate>;
}
