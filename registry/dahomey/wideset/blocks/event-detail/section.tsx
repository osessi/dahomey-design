'use client';

/**
 * Event detail, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Card } from '../../ui/card/Card';
import { type ReactNode, useId } from 'react';

/**
 * One part of the event in a bordered card: its 16px title in the header, then what it holds. The
 * title names the region. The main column is drawn this way; the side column's lists stay plain
 * (`SideSection`).
 */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();

  return (
    <section aria-labelledby={id}>
      <Card>
        <Card.Header>
          <h2 id={id} className="typography-label-strong-md text-ws-static-strong">
            {title}
          </h2>
        </Card.Header>
        {/* Card.Content keeps room on its right for a scrollbar; this puts the text back in line. */}
        <Card.Content contentClassName="pr-ws-6">{children}</Card.Content>
      </Card>
    </section>
  );
}
