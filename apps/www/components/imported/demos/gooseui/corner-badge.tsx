"use client";

/**
 * Corner Badge demo, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CornerBadgeDemo } from "@/registry/dahomey/gooseui/previews/corner-badge";

export default function Preview() {
  return <CornerBadgeDemo t={{ cardTitle: "Starter kit", cardText: "Everything you need to launch a small project.", newLabel: "New" }} />;
}
