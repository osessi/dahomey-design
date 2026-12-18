"use client";

/**
 * User menus · Sidebar footer demo, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SidebarUserMenu } from "@/registry/dahomey/geturui/examples/user-menus/sidebar-footer";

// The menu shown open, with the room it opens into.
export default function Demo() {
  return (
    <div className="flex h-[460px] w-[280px] items-end">
      <SidebarUserMenu defaultOpen />
    </div>
  );
}