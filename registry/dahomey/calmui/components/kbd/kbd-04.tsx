/**
 * Kbd in Text, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Kbd, KbdGroup } from "@/components/dahomey/kbd";

export default function KbdInTextDemo() {
  return (
    <p className="max-w-sm text-center text-muted-foreground text-sm leading-relaxed">
      Press{" "}
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>{" "}
      to open the command menu, or <Kbd>/</Kbd> to jump straight to search.
    </p>
  );
}
