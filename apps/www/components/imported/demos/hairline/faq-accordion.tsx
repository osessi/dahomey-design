"use client";

/**
 * FAQ accordion demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FaqAccordion } from "@/registry/dahomey/hairline/faq-accordion";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<FaqAccordion
  defaultOpen={[0]}
  items={[{ question: "Can I use it for client work?", answer: "Yes, one licence covers it." }]}
/>
    </div>
  );
}
