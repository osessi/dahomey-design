"use client";

/**
 * Jauge de quota, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Meter as AriaMeter,
  type MeterProps as AriaMeterProps,
  composeRenderProps,
  Label,
} from "react-aria-components";
import { cn } from "./utils";

export interface MeterProps
  extends Omit<AriaMeterProps, "className" | "children"> {
  label?: string;
  ref?: React.Ref<HTMLDivElement>;
  className?: AriaMeterProps["className"];
  children?: AriaMeterProps["children"];
}

export function Meter({ label, className, children, ...props }: MeterProps) {
  return (
    <AriaMeter
      {...props}
      data-slot="meter"
      className={composeRenderProps(className, (className) =>
        cn("grid w-full gap-2", className),
      )}
    >
      {children ??
        (({ percentage, valueText }) => (
          <>
            <div className="flex items-baseline gap-3 text-sm">
              {label && (
                <Label
                  data-slot="meter-label"
                  className="min-w-0 flex-1 font-medium wrap-anywhere"
                >
                  {label}
                </Label>
              )}
              <span
                data-slot="meter-value"
                className="ms-auto max-w-1/2 shrink-0 text-end font-mono tabular-nums text-muted-foreground wrap-anywhere"
              >
                {valueText}
              </span>
            </div>
            <div
              data-slot="meter-track"
              className="h-2 overflow-hidden rounded-full bg-secondary forced-colors:border rtl:-scale-x-100"
            >
              <div
                data-slot="meter-fill"
                className="h-full w-full origin-left rounded-full bg-primary forced-colors:bg-[Highlight] transition-[scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:duration-0"
                style={{ scale: `${percentage / 100} 1` }}
              />
            </div>
          </>
        ))}
    </AriaMeter>
  );
}
