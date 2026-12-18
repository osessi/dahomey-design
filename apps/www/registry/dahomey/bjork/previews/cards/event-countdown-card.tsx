"use client"

/**
 * Event countdown card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell"
import { EventCountdownCard } from "../../cards/event-countdown-card"
import { getGalleryItem } from "../demo-shell"

const item = getGalleryItem("event-countdown-card")

export default function Page() {
  return (
    <SimpleComponentDemoPage item={item} description="A compact event countdown card with animated urgency states and date-focused hierarchy." previewScaleClassName="w-[520px] scale-[0.92]">
      <EventCountdownCard />
    </SimpleComponentDemoPage>
  )
}
