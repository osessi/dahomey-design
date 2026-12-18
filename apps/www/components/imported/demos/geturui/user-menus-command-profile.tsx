"use client";

/**
 * User menus · Command profile demo, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CommandProfileMenu } from "@/registry/dahomey/geturui/examples/user-menus/command-profile";

// The menu shown open, with the room it opens into.
export default function Demo() {
  return (
    <div className="h-[520px] w-[340px]">
      <CommandProfileMenu defaultOpen />
    </div>
  );
}