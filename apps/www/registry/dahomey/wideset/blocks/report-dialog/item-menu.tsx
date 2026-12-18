'use client';

/**
 * Report dialog, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EllipsisIcon, FlagIcon, Link2Icon } from "../../lib/icons";
import { cn } from '../../lib/utils';
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { IconButton } from '../../ui/button/IconButton';
import { ListItem } from '../../ui/list-item/ListItem';

type ItemMenuProps = {
  /** Names the button: `Léon Mensah’s comment`. */
  label: string;
  onCopyLink: () => void;
  onReport: () => void;
  className?: string;
};

/**
 * What else a post or a comment can do, behind the ⋯ at the end of its first line: copy its link,
 * or report it. Report sits apart, under a line: it is the one that tells someone.
 */
export function ItemMenu({ label, onCopyLink, onReport, className }: ItemMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger {...{ asChild: true }}>
        <IconButton
          icon={EllipsisIcon}
          size="xs"
          variant="secondary"
          preset="ghost"
          aria-label={`More actions for ${label}`}
          className={cn('shrink-0', className)}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" className="ws-block-utility w-[13rem]">
        <DropdownMenu.Item onSelect={onCopyLink}>
          <ListItem.Prefix>
            <Link2Icon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Copy link</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item onSelect={onReport}>
          <ListItem.Prefix>
            <FlagIcon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>Report</ListItem.Label>
          </ListItem.Content>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
