'use client';

/**
 * Assistant, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): page header (title, a line of facts, the actions on the right); no PageHeader in Wideset.
import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { EllipsisIcon, Link2Icon, PencilIcon, PhoneIcon, TrashIcon } from "../../lib/icons";
import { Button } from '../../ui/button/Button';
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { IconButton } from '../../ui/button/IconButton';
import { ListItem } from '../../ui/list-item/ListItem';

import { deal } from './data';

const MENU: { label: string; icon: RemixiconComponentType }[] = [
  { label: 'Log a call', icon: PhoneIcon },
  { label: 'Copy link', icon: Link2Icon },
];

/** The dot between two facts on the header's line. */
function Dot() {
  return (
    <span aria-hidden="true" className="text-ws-static-subtle">
      {'·'}
    </span>
  );
}

/**
 * The deal's header: its name, then whose it is and who to talk to, and on the right what to do
 * with it. Nothing here is filled or in the brand colour: those belong to the assistant's action.
 */
export function RecordHeader() {
  return (
    <header className="gap-ws-12 flex flex-wrap items-center justify-between">
      <div className="gap-ws-2 flex min-w-0 flex-col">
        <h1 className="typography-title-sm text-ws-static-strong">{deal.name}</h1>
        <p className="typography-body-md text-ws-static-subtle gap-ws-5 flex flex-wrap items-center">
          <span>{deal.customer}</span>
          <Dot />
          <span>Contact {deal.contact.name}</span>
        </p>
      </div>

      <div className="gap-ws-5 flex items-center">
        <DropdownMenu>
          <DropdownMenu.Trigger {...{ asChild: true }}>
            <IconButton
              icon={EllipsisIcon}
              variant="secondary"
              preset="border"
              size="sm"
              aria-label="More actions"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end" className="ws-block-utility w-[14rem]">
            {MENU.map(({ label, icon: Icon }) => (
              <DropdownMenu.Item key={label}>
                <ListItem.Prefix>
                  <Icon className="size-ws-9" />
                </ListItem.Prefix>
                <ListItem.Content>
                  <ListItem.Label>{label}</ListItem.Label>
                </ListItem.Content>
              </DropdownMenu.Item>
            ))}
            <DropdownMenu.Separator />
            <DropdownMenu.Item variant="danger">
              <ListItem.Prefix>
                <TrashIcon className="size-ws-9" />
              </ListItem.Prefix>
              <ListItem.Content>
                <ListItem.Label>Delete deal</ListItem.Label>
              </ListItem.Content>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu>
        <Button variant="secondary" preset="border" size="sm">
          <Button.Icon icon={PencilIcon} />
          Edit
        </Button>
      </div>
    </header>
  );
}
