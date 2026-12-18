'use client';

/**
 * Event detail, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): person rows with an e-mail action; Wideset has no person row (ListItem is a 32px menu row with its own hover).
import { MailIcon } from "../../lib/icons";
import { IconButton } from '../../ui/button/IconButton';

import type { Host } from './data';
import { PersonAvatar } from './person-avatar';

/**
 * The hosts, each with a way to reach them: a quiet e-mail button at the row's end, named for the
 * person it writes to.
 */
export function HostList({ hosts }: { hosts: Host[] }) {
  return (
    <ul className="gap-ws-7 flex flex-col">
      {hosts.map((host) => (
        <li key={host.id} className="gap-ws-5 flex items-center">
          <PersonAvatar
            name={host.name}
            initials={host.initials}
            color={host.color}
            aria-hidden="true"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="typography-label-strong-sm text-ws-static-strong truncate">
              {host.name}
            </span>
            <span className="typography-caption-md text-ws-static-subtle truncate">
              {host.role}
            </span>
          </div>
          <IconButton
            {...{ asChild: true }}
            icon={MailIcon}
            variant="secondary"
            preset="ghost"
            size="sm"
            aria-label={`E-mail ${host.name}`}
          >
            {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- IconButton slots its icon into the anchor, which is named by its label */}
            <a href={`mailto:${host.email}`} />
          </IconButton>
        </li>
      ))}
    </ul>
  );
}
