/**
 * Disabled Input, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Input } from "@/components/dahomey/input";

export default function InputDisabledDemo() {
  return (
    <Input className="max-w-xs" disabled placeholder="Email" type="email" />
  );
}
