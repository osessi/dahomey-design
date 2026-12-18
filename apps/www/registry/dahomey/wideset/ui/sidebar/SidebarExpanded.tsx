'use client';

/**
 * Sidebar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useSidebarContext } from './Sidebar.context';
import type { SidebarExpandedProps } from './Sidebar.types';

const SidebarExpanded = ({ children }: SidebarExpandedProps) => {
  const { isCollapsed } = useSidebarContext();

  return isCollapsed ? null : children;
};

SidebarExpanded.displayName = 'Sidebar.Expanded';

export { SidebarExpanded };
