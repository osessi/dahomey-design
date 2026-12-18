"use client";

/**
 * Model Switcher, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ModelSwitcherPanel, type ModelSwitcherValue } from "./model-switcher";

export default function ModelSwitcherDemo() {
  const [value, setValue] = useState<ModelSwitcherValue>({ model: "quill-4", thinking: true, effort: 1 });
  return (
    <div className="flex h-[440px] items-start">
      <div className="rounded-xl bg-card">
        <ModelSwitcherPanel onValueChange={setValue} value={value} />
      </div>
    </div>
  );
}
