"use client";

/**
 * Reveal text, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell";
import { RevealText } from "../../heroes/reveal-text";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("reveal-text");

export default function Page() {

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A large reveal text animation with delayed overlay motion for title treatments and motion studies."
      previewScaleClassName="w-[860px] scale-[0.7]"
      fitMinWidth={440}
    >
      <div className="flex h-full min-h-[520px] w-full items-center justify-center overflow-hidden">
        <RevealText
          text="STUNNING"
          textColor="text-[var(--foreground)] dark:text-white"
          overlayColor="text-[var(--primary)]"
          fontSize="text-[clamp(68px,8.4vw,128px)]"
          letterDelay={0.08}
          overlayDelay={0.05}
          overlayDuration={0.4}
          springDuration={600}
        />
      </div>
    </SimpleComponentDemoPage>
  );
}
