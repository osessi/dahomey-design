"use client";

/**
 * News cards, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NewsCards } from "../../cards/news-cards";
import { SimpleComponentDemoPage } from "../demo-shell";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("news-cards");

export default function NewsCardsDemo() {
  return (
    <SimpleComponentDemoPage item={item} description="A responsive news card set with animated editorial cards and stacked content rhythm." previewScaleClassName="w-[980px] scale-[0.66]">
      <NewsCards enableAnimations />
    </SimpleComponentDemoPage>
  );
}
