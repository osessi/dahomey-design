"use client";

/**
 * Colour Field, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ColourField, type Oklch } from "./colour-field";

export default function ColourFieldDemo() {
  const [accent, setAccent] = useState<Oklch>({ l: 0.62, c: 0.19, h: 259 });

  return (
    <div className="w-80 max-w-full rounded-xl bg-card p-4">
      <ColourField label="Accent colour" onValueChange={setAccent} value={accent} />
    </div>
  );
}
