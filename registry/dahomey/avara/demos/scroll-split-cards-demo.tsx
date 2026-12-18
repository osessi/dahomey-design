"use client";

/**
 * Scroll Split Cards, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import {
  ScrollSplitCards,
  type ScrollSplitCardsProps,
} from "../blocks/ScrollSplitCardsBlock";

export default function ScrollSplitCardsDemo(props: ScrollSplitCardsProps) {
  return (
    <div className="w-full flex items-center justify-center">
      <ScrollSplitCards {...props} />
    </div>
  );
}
