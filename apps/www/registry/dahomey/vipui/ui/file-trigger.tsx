"use client";

/**
 * File Trigger, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  FileTrigger as AriaFileTrigger,
  type FileTriggerProps,
  InputContext,
} from "react-aria-components";
import { Button } from "./button";

export function FileTrigger({
  label = "Choose files",
  className,
  children,
  ...props
}: FileTriggerProps & {
  label?: string;
  className?: string;
}) {
  return (
    <InputContext value={null}>
      <AriaFileTrigger {...props}>
        {children ?? (
          <Button
            data-slot="file-trigger-button"
            variant="outline"
            className={className}
          >
            {label}
          </Button>
        )}
      </AriaFileTrigger>
    </InputContext>
  );
}
