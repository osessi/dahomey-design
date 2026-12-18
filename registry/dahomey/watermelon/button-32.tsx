/**
 * Bouton à pastille d'icône, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Share as IoShareOutline } from "lucide-react";

import { Button } from '@/components/dahomey/button';

const Button32 = () => {
  return (
    <Button variant="outline" className="rounded-md px-2 h-10.5">
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
        <IoShareOutline size="1em" />
      </span>
      Post
    </Button>
  );
};

export default Button32;
