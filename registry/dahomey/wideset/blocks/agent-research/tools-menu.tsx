'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EllipsisIcon, PaperclipIcon, PlugIcon } from "../../lib/icons";
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { ListItem } from '../../ui/list-item/ListItem';

import { IconAction } from './icon-action';

/**
 * The "…" at the end of the composer's tools: what is used now and then and needs no place of its
 * own in the bar. Add files puts a file on the composer's tray, on a screen that takes files; the
 * connectors are managed from here. Its rows are the AI chat starting point's: a 20px slot with a 16px subtle glyph.
 */
export function ToolsMenu({ onAttach }: { onAttach?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger {...{ asChild: true }}>
        <IconAction label="More tools" icon={EllipsisIcon} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content side="top" align="start" className="ws-block-utility w-[14rem]">
        {onAttach && (
          <DropdownMenu.Item onSelect={onAttach}>
            <ListItem.Prefix className="size-ws-11 justify-center">
              <PaperclipIcon aria-hidden className="size-ws-9 text-ws-static-subtle" />
            </ListItem.Prefix>
            <ListItem.Content>
              <ListItem.Label>Add files</ListItem.Label>
            </ListItem.Content>
          </DropdownMenu.Item>
        )}
        {/* A placeholder: wire it to your app's connector settings; the sample has none. */}
        <DropdownMenu.Item>
          <ListItem.Prefix className="size-ws-11 justify-center">
            <PlugIcon aria-hidden className="size-ws-9 text-ws-static-subtle" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Manage connectors</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
