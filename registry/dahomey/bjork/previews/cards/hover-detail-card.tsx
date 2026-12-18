"use client";

/**
 * Hover detail card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell";
import { HoverDetailCard } from "../../cards/hover-detail-card";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("hover-detail-card");

export default function Page() {
  return (
    <SimpleComponentDemoPage item={item} description="A hover detail card for collection tiles, archive actions, and compact media metadata." previewScaleClassName="w-[560px] scale-[0.9]">
      <HoverDetailCard
        title="Studio shots"
        subtitle="52 tiles"
        primaryButton={{
          text: "Go to collection",
          color: "bg-white/90",
          hoverColor: "hover:bg-white",
          textColor: "text-gray-900",
        }}
        secondaryButton={{
          text: "Edit rules",
          color: "bg-primary/70",
          hoverColor: "hover:bg-primary/40",
          textColor: "text-white",
        }}
        pills={{
          left: {
            text: "1×1",
            color: "bg-[var(--primary)]/12",
            textColor: "text-[var(--primary)] dark:text-[var(--primary)]",
          },
          sparkle: {
            show: true,
            color: "bg-[var(--primary)]/12 text-[var(--primary)] dark:bg-[var(--background)] dark:text-[var(--primary)]",
          },
          right: {
            text: "Published",
            color: "bg-brand-3/12",
            textColor: "text-brand-3",
          },
        }}
        enableAnimations={true}
      />
    </SimpleComponentDemoPage>
  );
}
