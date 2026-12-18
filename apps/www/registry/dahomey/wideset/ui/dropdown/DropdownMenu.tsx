'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { use } from "react";
import { PreviewMode } from "../../lib/preview";

import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from './DropdownMenu.parts';
import type { DropdownMenuProps, DropdownMenuWithSubComponents } from './DropdownMenu.types';
import { DropdownMenuContent } from './DropdownMenuContent';
import { DropdownMenuItem } from './DropdownMenuItem';
import { DropdownMenuLabel } from './DropdownMenuLabel';
import { DropdownMenuSeparator } from './DropdownMenuSeparator';
import { DropdownMenuTrigger } from './DropdownMenuTrigger';

const DropdownMenu = ((props: DropdownMenuProps) => (
  <DropdownMenuPrimitive.Root {...props}  modal={use(PreviewMode) ? false : props.modal}/>
)) as DropdownMenuWithSubComponents;

DropdownMenu.displayName = 'DropdownMenu';

DropdownMenu.CheckboxItem = DropdownMenuCheckboxItem;
DropdownMenu.Content = DropdownMenuContent;
DropdownMenu.Group = DropdownMenuGroup;
DropdownMenu.Item = DropdownMenuItem;
DropdownMenu.ItemIndicator = DropdownMenuItemIndicator;
DropdownMenu.Label = DropdownMenuLabel;
DropdownMenu.Portal = DropdownMenuPortal;
DropdownMenu.RadioGroup = DropdownMenuRadioGroup;
DropdownMenu.RadioItem = DropdownMenuRadioItem;
DropdownMenu.Separator = DropdownMenuSeparator;
DropdownMenu.Sub = DropdownMenuSub;
DropdownMenu.SubContent = DropdownMenuSubContent;
DropdownMenu.SubTrigger = DropdownMenuSubTrigger;
DropdownMenu.Trigger = DropdownMenuTrigger;

export * from './DropdownMenu.parts';
export { DropdownMenu };
