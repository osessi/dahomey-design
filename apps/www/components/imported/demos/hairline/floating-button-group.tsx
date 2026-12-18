"use client";

/**
 * Floating button group demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FloatingButtonGroup } from "@/registry/dahomey/hairline/floating-button-group";
import { MousePointer, Hand, Square, Type } from "lucide-react";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<FloatingButtonGroup
  dock="inline"
  tools={[
    { id: "select", label: "Select", icon: <MousePointer size={14} />, shortcut: "V" },
    { id: "hand", label: "Hand", icon: <Hand size={14} />, shortcut: "H" },
    { id: "frame", label: "Frame", icon: <Square size={14} />, shortcut: "F" },
    { id: "text", label: "Text", icon: <Type size={14} />, shortcut: "T" },
  ]}
  zoomValue={100}
  onZoomChange={(zoom) => console.log(zoom)}
/>
    </div>
  );
}
