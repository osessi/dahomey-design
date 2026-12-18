"use client";

/**
 * User menus · Avatar dropdown demo, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AvatarDropdown } from "@/registry/dahomey/geturui/examples/user-menus/avatar-dropdown";

// The menu shown open, with the room it opens into.
export default function Demo() {
  return (
    <div className="flex h-[560px] w-[340px] items-start justify-end">
      <AvatarDropdown defaultOpen />
    </div>
  );
}