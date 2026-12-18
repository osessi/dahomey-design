"use client";

/**
 * Radio Group demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Radio, RadioGroup } from "@/registry/dahomey/smoothui/radio-group";
import { useState } from "react";

export default function RadioGroupDemo() {
  const [value, setValue] = useState("comfortable");

  return (
    <div className="flex w-full max-w-xs items-center justify-center p-8">
      <RadioGroup onValueChange={setValue} value={value}>
        <Radio id="compact" value="compact">
          Compact
        </Radio>
        <Radio id="comfortable" value="comfortable">
          Comfortable
        </Radio>
        <Radio id="spacious" value="spacious">
          Spacious
        </Radio>
      </RadioGroup>
    </div>
  );
}
