"use client";

/**
 * Split pane demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitPane } from "@/registry/dahomey/hairline/split-pane";
import "./_sounds";

import { stub } from "../stub";

const setSplit = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SplitPane
  defaultSplit={50}
  first={<div className="p-4">Left Editor</div>}
  second={<div className="p-4">Right Preview</div>}
  onSplitCommit={setSplit}
/>
    </div>
  );
}
