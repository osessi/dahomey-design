'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArchiveIcon, EllipsisIcon, EyeIcon, PencilIcon, TrashIcon } from "../../lib/icons";
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { ListItem } from '../../ui/list-item/ListItem';

import { IconAction } from './icon-action';
import { MenuChoice } from './menu-choice';
import { MenuSub } from './menu-sub';
import type { TranscriptView } from './model';

const VIEWS: { id: TranscriptView; label: string; note: string }[] = [
  { id: 'normal', label: 'Normal', note: 'Steps and reasoning folded' },
  { id: 'thinking', label: 'Thinking', note: 'Reasoning open' },
  { id: 'verbose', label: 'Verbose', note: 'Every step open with its output' },
];

type ThreadMenuProps = {
  view: TranscriptView;
  onViewChange: (view: TranscriptView) => void;
};

/**
 * The "…" at the end of the top bar: what can be done with the open thread, and, in a submenu
 * that shows the current choice, how much of the agent's work its transcript shows. Icons on
 * every item, the one destructive action last, after a line.
 */
export function ThreadMenu({ view, onViewChange }: ThreadMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger {...{ asChild: true }}>
        <IconAction label="More" icon={EllipsisIcon} side="bottom" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" className="ws-block-utility w-[15rem]">
        <DropdownMenu.Item>
          <ListItem.Prefix>
            <PencilIcon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Rename</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <MenuSub
          icon={EyeIcon}
          label="Transcript view"
          value={VIEWS.find((item) => item.id === view)?.label}
        >
          <DropdownMenu.RadioGroup
            aria-label="Transcript view"
            value={view}
            onValueChange={(value) => onViewChange(value as TranscriptView)}
          >
            {VIEWS.map((item) => (
              <MenuChoice key={item.id} value={item.id}>
                <ListItem.Content>
                  <ListItem.Label>{item.label}</ListItem.Label>
                  <ListItem.Description>{item.note}</ListItem.Description>
                </ListItem.Content>
              </MenuChoice>
            ))}
          </DropdownMenu.RadioGroup>
        </MenuSub>
        <DropdownMenu.Item>
          <ListItem.Prefix>
            <ArchiveIcon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Archive</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item variant="danger">
          <ListItem.Prefix>
            <TrashIcon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Delete</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
