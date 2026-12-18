/**
 * Bouton copier l'URL, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from '@/components/dahomey/button';
import { Copy as IoCopy } from "lucide-react";

const Button15 = () => {
  return (
    <div className="flex h-12 items-center overflow-hidden rounded-lg border px-1">
      <p className="text-muted-foreground max-w-56 truncate overflow-hidden px-1 text-sm">
        https://example.com/
      </p>
      <Button
        size="icon"
        className="rounded-lg bg-primary text-background hover:bg-primary/90 focus-visible:ring-primary/20"
      >
        <IoCopy size="1em" />
        <span className="sr-only">Copy</span>
      </Button>
    </div>
  );
};

export default Button15;
