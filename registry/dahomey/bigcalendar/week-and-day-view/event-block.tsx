/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from "class-variance-authority";
import { format, differenceInMinutes, parseISO } from "date-fns";

import { useCalendar } from "../contexts/calendar-context";

import { EventDetailsDialog } from "../dialogs/event-details-dialog";

import { cn } from "@/lib/utils";

import type { HTMLAttributes } from "react";
import type { IEvent } from "../interfaces";
import type { VariantProps } from "class-variance-authority";

const calendarWeekEventCardVariants = cva(
  "flex cursor-pointer select-none flex-col gap-0.5 truncate whitespace-nowrap rounded-md border px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
  {
    variants: {
      color: {
        // Colored and mixed variants
        blue: "[--ev:var(--brand-2)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        green: "[--ev:var(--brand-3)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        red: "[--ev:var(--destructive)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        yellow: "[--ev:color-mix(in_srgb,var(--brand-3)_50%,var(--primary))] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        purple: "[--ev:var(--primary)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        orange: "[--ev:var(--foreground)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",
        gray: "[--ev:var(--muted-foreground)] [&_.event-dot]:fill-[var(--ev)] border-[color-mix(in_srgb,var(--ev)_38%,var(--background))] bg-[color-mix(in_srgb,var(--ev)_16%,var(--background))] text-[color-mix(in_srgb,var(--ev)_40%,var(--foreground))]",

        // Dot variants
        "blue-dot": "[--ev:var(--brand-2)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "green-dot": "[--ev:var(--brand-3)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "red-dot": "[--ev:var(--destructive)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "orange-dot": "[--ev:var(--foreground)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "purple-dot": "[--ev:var(--primary)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "yellow-dot": "[--ev:color-mix(in_srgb,var(--brand-3)_50%,var(--primary))] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "gray-dot": "[--ev:var(--muted-foreground)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
      },
    },
    defaultVariants: {
      color: "blue-dot",
    },
  }
);

interface IProps extends HTMLAttributes<HTMLDivElement>, Omit<VariantProps<typeof calendarWeekEventCardVariants>, "color"> {
  event: IEvent;
}

export function EventBlock({ event, className }: IProps) {
  const { badgeVariant, t } = useCalendar();

  const start = parseISO(event.startDate);
  const end = parseISO(event.endDate);
  const durationInMinutes = differenceInMinutes(end, start);
  const heightInPixels = (durationInMinutes / 60) * 96 - 8;

  const color = (badgeVariant === "dot" ? `${event.color}-dot` : event.color) as VariantProps<typeof calendarWeekEventCardVariants>["color"];

  const calendarWeekEventCardClasses = cn(calendarWeekEventCardVariants({ color, className }), durationInMinutes < 35 && "py-0 justify-center");

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.currentTarget instanceof HTMLElement) e.currentTarget.click();
    }
  };

  return (
      <EventDetailsDialog event={event}>
        <div role="button" tabIndex={0} className={calendarWeekEventCardClasses} style={{ height: `${heightInPixels}px` }} onKeyDown={handleKeyDown}>
          <div className="flex items-center gap-1.5 truncate">
            {["mixed", "dot"].includes(badgeVariant) && (
              <svg width="8" height="8" viewBox="0 0 8 8" className="event-dot shrink-0">
                <circle cx="4" cy="4" r="4" />
              </svg>
            )}

            <p className="truncate font-semibold">{event.title}</p>
          </div>

          {durationInMinutes > 25 && (
            <p className="truncate">
              {format(start, t.time, { locale: t.dfns })} - {format(end, t.time, { locale: t.dfns })}
            </p>
          )}
        </div>
      </EventDetailsDialog>
  );
}
