/**
 * Paire annuler / confirmer, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { XCircle as HiXCircle } from "lucide-react";
import { Rosette as HiCheckCircle } from "./kit/rosette";

import { Button } from '@/components/dahomey/button';

const Button18 = () => {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button className="bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 flex items-center gap-2 rounded-none">
        Cancel
        <HiXCircle size="1em" />
      </Button>

      <Button className="flex items-center gap-2 rounded-none bg-brand-3/10 text-brand-3 hover:bg-brand-3/20 focus-visible:ring-brand-3/20">
        Confirm
        <HiCheckCircle size="1em" />
      </Button>
    </div>
  );
};

export default Button18;
