'use client';

/**
 * Assistant, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { CircleDotIcon, MailIcon, StickyNoteIcon } from "../../lib/icons";
import { Button } from '../../ui/button/Button';

import type { Source } from './data';

const ICON: Record<Source['kind'], RemixiconComponentType> = {
  email: MailIcon,
  call: CircleDotIcon,
  note: StickyNoteIcon,
};

/**
 * Where an answer comes from, as small links under it: an e-mail, a call recording, a note, each
 * named by whose and when, each opening its source. They are quiet bordered xs buttons on
 * links, since Chip is a button and cannot be a link.
 */
export function SourceLinks({ sources }: { sources: Source[] }) {
  return (
    <ul aria-label="Sources" className="gap-ws-3 flex flex-wrap">
      {sources.map((source) => (
        <li key={source.id}>
          <Button {...{ asChild: true }} variant="secondary" preset="border" size="xs">
            <a href={source.href}>
              <Button.Icon icon={ICON[source.kind]} />
              {source.label}
            </a>
          </Button>
        </li>
      ))}
    </ul>
  );
}
