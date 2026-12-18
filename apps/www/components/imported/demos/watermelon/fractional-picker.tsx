"use client";

/**
 * Fractional Picker (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { FractionalPicker } from "@/registry/dahomey/watermelon/fractional-picker";

export default function FractionalPickerDemo() {
  const [value, setValue] = useState(24);

  return (
   <>
      <FractionalPicker value={value} onChange={setValue} min={0} max={30} defaultValue={10} />
    </>
  );
}
