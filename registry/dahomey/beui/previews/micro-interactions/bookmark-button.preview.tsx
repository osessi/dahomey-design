"use client";

/**
 * Bookmark Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { BookmarkButton } from "../../motion/bookmark-button";
import { useAutoplay } from "./autoplay";

export function BookmarkButtonPreview() {
  const [saved, setSaved] = useState(false);
  const stage = useAutoplay(() => setSaved((value) => !value), 2000);

  return (
    <div {...stage}>
      <BookmarkButton sound saved={saved} onSavedChange={setSaved} />
    </div>
  );
}
