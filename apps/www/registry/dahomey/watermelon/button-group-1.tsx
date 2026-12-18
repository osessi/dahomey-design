/**
 * Bouton et compteur accolés, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { LucideIcon } from 'lucide-react';
import { UploadIcon } from 'lucide-react';

import { Button } from '@/components/dahomey/button';

type ButtonGroupData = {
  actionLabel: string;
  countLabel: string;
  icon: LucideIcon;
};

const buttonGroup: ButtonGroupData = {
  actionLabel: 'Upload',
  countLabel: '24 files',
  icon: UploadIcon,
};

const ButtonGroup1 = () => {
  const Icon = buttonGroup.icon;

  return (
    <div className="inline-flex w-fit -space-x-px rounded-md rtl:space-x-reverse">
      <Button
        variant="outline"
        className="border-border/70 gap-2 rounded-none rounded-l-md px-3 shadow-none focus-visible:z-10"
      >
        <Icon className="size-4" />
        {buttonGroup.actionLabel}
      </Button>
      <span className="border-border/70 bg-muted/20 text-muted-foreground flex items-center rounded-r-md border px-3 text-sm font-medium">
        {buttonGroup.countLabel}
      </span>
    </div>
  );
};

export default ButtonGroup1;
