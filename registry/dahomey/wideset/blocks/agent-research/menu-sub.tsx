'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { ChevronRightIcon } from "../../lib/icons";
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { ListItem } from '../../ui/list-item/ListItem';
import type { ReactNode } from 'react';

type MenuSubProps = {
  icon: RemixiconComponentType;
  label: string;
  /** What is chosen inside now, shown quietly before the chevron ("Match system"). */
  value?: string;
  children: ReactNode;
};

/**
 * A row that opens a second menu beside the first: hover, → or Enter opens it, ← or Esc goes back.
 * The row is a `ListItem` like every other item, with the choice it holds and a chevron after the
 * label; while its panel is open it keeps the hover fill, so the eye can follow where it came from.
 */
export function MenuSub({ icon: Icon, label, value, children }: MenuSubProps) {
  return (
    <DropdownMenu.Sub>
      <DropdownMenu.SubTrigger
        {...{ asChild: true }}
        className="min-h-ws-14 data-[state=open]:bg-ws-dynamic-secondary-alpha-hover outline-hidden"
      >
        <ListItem>
          <ListItem.Prefix>
            <Icon className="size-ws-9" />
          </ListItem.Prefix>
          <ListItem.Content>
            <ListItem.Label>{label}</ListItem.Label>
          </ListItem.Content>
          <ListItem.Suffix>
            {value && <span className="text-ws-static-subtle">{value}</span>}
            <ChevronRightIcon aria-hidden="true" className="size-ws-9" />
          </ListItem.Suffix>
        </ListItem>
      </DropdownMenu.SubTrigger>
      <DropdownMenu.SubContent className="ws-block-utility" sideOffset={8} alignOffset={-4} collisionPadding={12}>
        {children}
      </DropdownMenu.SubContent>
    </DropdownMenu.Sub>
  );
}
