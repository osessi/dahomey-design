/**
 * Bouton avec badge de notification, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bell as FaBell } from "lucide-react";

import { Badge } from '@/components/dahomey/badge';
import { Button } from '@/components/dahomey/button';

const Button23 = () => {
  return (
    <Button variant="outline" className="relative">
      <FaBell size="1em" />
      Inbox
      <Badge
        variant="destructive"
        className="absolute -top-2.5 -right-2.5 h-5 min-w-5 bg-destructive px-1 text-background tabular-nums"
      >
        8
      </Badge>
    </Button>
  );
};

export default Button23;
