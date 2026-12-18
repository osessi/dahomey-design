/**
 * Badge d'état à pastille, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from '@/components/dahomey/badge';

const Badge12 = () => {
  return (
    <Badge className="border-none bg-primary/10 text-primary focus-visible:ring-primary/20 focus-visible:outline-none [a&]:hover:bg-primary/5">
      <span
        className="size-2 rounded-full bg-primary"
        aria-hidden="true"
      />
      In Progress
    </Badge>
  );
};

export default Badge12;
