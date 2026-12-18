"use client";

/**
 * Scroll Reveal Paragraph demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ScrollRevealParagraph from "@/registry/dahomey/smoothui/scroll-reveal-paragraph";

const PASSAGE =
  "At low tide, the coastline turns into a map of shallow pools and black stone. The water moves quietly through the gaps, leaving a thin line of silver on every ledge.";

export default function ScrollRevealParagraphDemo() {
  return (
    <div className="flex min-h-[26rem] w-full max-w-lg flex-col justify-center px-4">
      <ScrollRevealParagraph className="text-foreground" paragraph={PASSAGE} />
    </div>
  );
}
