/**
 * Default Kbd, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Kbd } from "@/components/dahomey/kbd";

const keys = ["⌘", "⇧", "⌥", "⌃", "⏎", "Esc", "K"];

export default function KbdDefaultDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </div>
  );
}
