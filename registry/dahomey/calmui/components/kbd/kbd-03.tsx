/**
 * Kbd in Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import { Kbd, KbdGroup } from "@/components/dahomey/kbd";

export default function KbdInButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline">
        Search
        <KbdGroup data-icon="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Button variant="outline">
        Cancel
        <Kbd data-icon="inline-end">Esc</Kbd>
      </Button>
      <Button variant="outline">
        Save
        <KbdGroup data-icon="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </Button>
    </div>
  );
}
