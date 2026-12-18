"use client";

/**
 * Bonuses incentives card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode } from "../../use-preview-mode";
import { SimpleComponentDemoPage } from "../demo-shell";
import { BonusesIncentivesCard } from "../../cards/bonuses-incentives-card";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("bonuses-incentives-card");

export default function BonusesIncentivesCardPage() {
  const isPreview = usePreviewMode();

  return (
    <SimpleComponentDemoPage item={item} description="A bonuses and incentives card with animated circular details and expandable reward-style content." previewScaleClassName="w-[640px] scale-[0.84]" fitMinWidth={400}>
      <BonusesIncentivesCard enableAnimations={!isPreview} />
    </SimpleComponentDemoPage>
  );
}
