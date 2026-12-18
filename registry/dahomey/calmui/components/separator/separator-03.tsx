/**
 * Separator with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Separator } from "../../primitives/separator";

export default function SeparatorWithLabelDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-muted-foreground text-xs uppercase">
        Or continue with
      </span>
      <Separator className="flex-1" />
    </div>
  );
}
