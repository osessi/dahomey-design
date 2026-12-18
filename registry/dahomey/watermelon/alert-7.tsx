'use client';

/**
 * Alerte de téléversement, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, useEffect } from 'react';
import { Upload as MdOutlineFileUpload } from "lucide-react";
import { X as RxCross2 } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from './primitives/alert';
import { Button } from '@/components/dahomey/button';
import { Progress } from './primitives/progress';

const Alert7 = () => {
  const [isActive, setIsActive] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(50), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!isActive) return null;

  return (
    <Alert className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex w-full items-start gap-3">
        <MdOutlineFileUpload className="size-5 shrink-0" />

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <AlertTitle>Uploading your &apos;cover.png&apos;</AlertTitle>
            <AlertDescription>
              Please wait While we upload your image.
            </AlertDescription>
          </div>

          <Progress
            value={progress}
            className="*:h-1.5 *:bg-brand-3/20 dark:*:bg-brand-3/14 [&_[data-slot=progress-indicator]]:bg-brand-3! dark:[&_[data-slot=progress-indicator]]:bg-brand-3/70!"
            aria-label="Upload Progress"
          />

          <div className="flex items-center gap-4">
            <Button variant="ghost" className="h-7 rounded-md px-2">
              Cancel
            </Button>
            <Button
              variant="ghost"
              disabled
              className="h-7 rounded-md px-2 text-brand-3 hover:bg-brand-3/10 hover:text-brand-3"
            >
              Upload another
            </Button>
          </div>
        </div>

        <button
          className="size-4 shrink-0 cursor-pointer"
          onClick={() => setIsActive(false)}
        >
          <RxCross2 className="size-4" />
          <span className="sr-only">Close</span>
        </button>
      </div>
    </Alert>
  );
};

export default Alert7;
