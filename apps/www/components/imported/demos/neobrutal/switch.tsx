"use client";

/**
 * Switch demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { Switch } from "@/registry/dahomey/neobrutal/switch";

export default function SwitchDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="w-full max-w-sm rounded-[6px] border-2 border-foreground bg-surface-1 p-4 shadow-[4px_4px_0_0_var(--foreground)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <label htmlFor="auto-publish" className="text-sm font-bold leading-none select-none">
            Auto-publish documentation
          </label>
          <p className="mt-1 text-sm leading-5 text-foreground/75">
            Deploy the docs site after the registry checks pass.
          </p>
        </div>
        <Switch id="auto-publish" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <output className="mt-4 block border-t-2 border-foreground pt-3 text-sm">
        Preview setting: <strong>{enabled ? "enabled" : "disabled"}</strong>
      </output>
    </div>
  );
}
