"use client";

/**
 * Split Accordion demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitAccordion } from "@/registry/dahomey/uibrik/split-accordion/split-accordion";

const items = [
  { title: "How long is the free trial?", content: "Fourteen days with every feature included. No card needed to start, and nothing is charged unless you choose a plan." },
  { title: "Can I change plans later?", content: "Yes, at any time. Upgrades apply straight away; downgrades take effect at the end of the current billing period." },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <SplitAccordion
      items={items}
      type="single"
      gap={12}
      radius={20}
      defaultOpen={[]}
    />
    </>
  );
}
