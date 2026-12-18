/**
 * Bouton avec compteur, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MailOpen as IoMailOpenOutline } from "lucide-react";

import { Badge } from '@/components/dahomey/badge';
import { Button } from '@/components/dahomey/button';

const Button33 = () => {
  return (
    <Button variant="outline">
      <IoMailOpenOutline size="1em" />
      Inbox
      <Badge variant="destructive" className="px-1.5 py-px">
        99+
      </Badge>
    </Button>
  );
};

export default Button33;
