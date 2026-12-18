"use client";

/**
 * Share Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShareButton } from "../../motion/share-button";
import { useAutoplay } from "./autoplay";

export function ShareButtonPreview() {
  // Fan out, choose Copy link (the button only reports it, nothing is
  // copied), let it fold back, repeat.
  const stage = useAutoplay(() => {
    const root = stage.ref.current;
    const copy = root?.querySelector<HTMLButtonElement>('button[aria-label="Copy link"]');
    if (copy) copy.click();
    else if (!root?.querySelector('button[aria-label="Copied"]')) {
      root?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.click();
    }
  }, 1300);

  return (
    // Room above for the fan to open into.
    <div {...stage} className="pt-20">
      <ShareButton sound />
    </div>
  );
}
