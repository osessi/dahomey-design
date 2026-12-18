"use client"

/**
 * Profile hover card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell"
import { ProfileHoverCard } from "../../cards/profile-hover-card"
import { getGalleryItem } from "../demo-shell"

const item = getGalleryItem("profile-hover-card")

export default function Page() {
  return (
    <SimpleComponentDemoPage item={item} description="A profile card with hover affordances for people grids, team views, and social surfaces." previewScaleClassName="w-[520px] scale-[0.92]">
      <ProfileHoverCard />
    </SimpleComponentDemoPage>
  )
}
