"use client";

/**
 * Emoji picker demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EmojiPicker } from "@/registry/dahomey/knowns/emoji-picker/emoji-picker";

export default function Demo() {
  return (
    <div className="w-[360px]">
      <EmojiPicker onSelect={() => {}} />
    </div>
  );
}
