/**
 * Bouton cloche à pastille, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from '@/components/dahomey/button';
import { Bell as FaBell } from "lucide-react";

const Button38 = () => {
  return (
    <Button variant="outline" size="icon" className="relative">
      <FaBell size="1em"  />
      <span className="absolute -top-0.5 -right-0.5 size-2 animate-bounce rounded-full bg-primary" />
      <span className="sr-only">Notifications</span>
    </Button>
  );
};

export default Button38;
