/**
 * Badge d'état à icône, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from '@/components/dahomey/badge';
import { CircleAlert as MdError } from "lucide-react";

const Badge17 = () => {
  return (
    <Badge
      variant="outline"
      className="rounded-sm border-primary bg-primary/10 text-primary [a&]:hover:bg-primary/10"
    >
      <MdError className="size-3" />
      Pending
    </Badge>
  );
};

export default Badge17;
