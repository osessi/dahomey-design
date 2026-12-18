/**
 * Alerte avec lien, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight as FiArrowRight } from "lucide-react";
import { Alert, AlertTitle } from './primitives/alert';

import { CircleAlert as MdError } from "lucide-react";
import { buttonVariants } from '@/components/dahomey/button';

const Alert4 = () => {
  return (
    <Alert className="flex items-center justify-between border-brand-3 text-brand-3 [&>svg]:translate-y-0">
      <MdError size="1em" />
      <AlertTitle className="flex-1">You have a new message!</AlertTitle>
      <a
        href="#"
        className={buttonVariants({
          variant: 'link',
          size: 'sm',
          className:
            'group h-7 rounded-lg text-brand-3 hover:bg-brand-3/10',
        })}
      >
        Link
        <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </a>
    </Alert>
  );
};

export default Alert4;
