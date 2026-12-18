'use client';

/**
 * Alerte refermable, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import { CircleAlert as MdError } from "lucide-react";
import { X as RxCross2 } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from './primitives/alert';

const Alert3 = () => {
  const [isActive, setIsActive] = useState(true);

  if (!isActive) return null;

  return (
    <Alert className="flex justify-between">
      <MdError size="1em" />
      <div className="flex-1 flex-col justify-center gap-1">
        <AlertTitle>You have a new message!</AlertTitle>
        <AlertDescription>12 unread messages waiting for you.</AlertDescription>
      </div>
      <button
        className="cursor-pointer self-start"
        onClick={() => setIsActive(false)}
      >
        <RxCross2 className="size-4" />
        <span className="sr-only">Close</span>
      </button>
    </Alert>
  );
};

export default Alert3;
