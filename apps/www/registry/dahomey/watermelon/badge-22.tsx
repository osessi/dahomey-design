'use client';

/**
 * Badge sélectionnable, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import { Badge } from '@/components/dahomey/badge';
import { Rosette as GoCheckCircleFill } from "./kit/rosette";

const Badge22 = () => {
  const [selected, setSelected] = useState(false);

  return (
    <Badge
      variant={selected ? 'secondary' : 'outline'}
      onClick={() => setSelected((prev) => !prev)}
      className="focus-visible:ring-ring/50 relative inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg outline-none select-none focus-visible:ring-2"
    >
      {selected && (
        <GoCheckCircleFill
          className="size-3 translate-y-[0.5px] text-brand-3"
          aria-hidden="true"
        />
      )}

      <span>{selected ? 'Selected' : 'Selectable'}</span>
    </Badge>
  );
};

export default Badge22;
