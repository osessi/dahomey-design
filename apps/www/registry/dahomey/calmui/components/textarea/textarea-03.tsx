/**
 * Disabled Textarea, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Textarea } from "@/components/dahomey/textarea";

export default function TextareaDisabledDemo() {
  return <Textarea className="max-w-sm" disabled placeholder="Type your message here." />;
}
