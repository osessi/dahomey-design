'use client';

/**
 * Details modal, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from '../../ui/button/Button';
import { useState } from 'react';

import { orders } from './data';
import { OrderDetailsModal } from './order-details-modal';

/** Details modal: a record read over the page, here over an empty page that reopens it. */
export default function ModalDetailsBlock() {
  const [open, setOpen] = useState(true);
  // The middle order of three, so both steps in the footer have somewhere to go.
  const [index, setIndex] = useState(1);

  return (
    <div className="ws-block-utility bg-ws-static-foreground flex h-full items-center justify-center">
      <Button variant="secondary" preset="border" onClick={() => setOpen(true)}>
        Open order
      </Button>
      <OrderDetailsModal
        order={orders[index]}
        open={open}
        onOpenChange={setOpen}
        onPrevious={index > 0 ? () => setIndex((index) => index - 1) : undefined}
        onNext={index < orders.length - 1 ? () => setIndex((index) => index + 1) : undefined}
      />
    </div>
  );
}
