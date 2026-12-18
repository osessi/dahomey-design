"use client";

/**
 * Context Menu, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  MenuTrigger as AriaMenuTrigger,
  type MenuTriggerProps,
} from "react-aria-components";

export {
  Menu as ContextMenu,
  MenuContent as ContextMenuContent,
  MenuItem as ContextMenuItem,
  MenuPopover as ContextMenuPopover,
  MenuSection as ContextMenuSection,
  MenuSeparator as ContextMenuSeparator,
} from "./menu";

export function ContextMenuTrigger(props: Omit<MenuTriggerProps, "trigger">) {
  return <AriaMenuTrigger {...props} trigger="contextMenu" />;
}
