/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from "class-variance-authority";
import { endOfDay, format, isSameDay, parseISO, startOfDay } from "date-fns";

import { useCalendar } from "../contexts/calendar-context";

import { EventDetailsDialog } from "../dialogs/event-details-dialog";

import { cn } from "@/lib/utils";

import type { IEvent } from "../interfaces";
import type { VariantProps } from "class-variance-authority";

const eventBadgeVariants = cva(
  "mx-1 flex size-auto h-6.5 cursor-pointer select-none items-center justify-between gap-1.5 truncate whitespace-nowrap rounded-md border px-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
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
        "yellow-dot": "[--ev:color-mix(in_srgb,var(--brand-3)_50%,var(--primary))] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "purple-dot": "[--ev:var(--primary)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "orange-dot": "[--ev:var(--foreground)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
        "gray-dot": "[--ev:var(--muted-foreground)] [&_.event-dot]:fill-[var(--ev)] border-border bg-muted text-foreground",
      },
      multiDayPosition: {
        first: "relative z-10 mr-0 w-[calc(100%_-_3px)] rounded-r-none border-r-0 [&>span]:mr-2.5",
        middle: "relative z-10 mx-0 w-[calc(100%_+_1px)] rounded-none border-x-0",
        last: "ml-0 rounded-l-none border-l-0",
        none: "",
      },
    },
    defaultVariants: {
      color: "blue-dot",
    },
  }
);

interface IProps extends Omit<VariantProps<typeof eventBadgeVariants>, "color" | "multiDayPosition"> {
  event: IEvent;
  cellDate: Date;
  eventCurrentDay?: number;
  eventTotalDays?: number;
  className?: string;
  position?: "first" | "middle" | "last" | "none";
}

export function MonthEventBadge({ event, cellDate, eventCurrentDay, eventTotalDays, className, position: propPosition }: IProps) {
  const { badgeVariant, t } = useCalendar();

  const itemStart = startOfDay(parseISO(event.startDate));
  const itemEnd = endOfDay(parseISO(event.endDate));

  if (cellDate < itemStart || cellDate > itemEnd) return null;

  let position: "first" | "middle" | "last" | "none" | undefined;

  if (propPosition) {
    position = propPosition;
  } else if (eventCurrentDay && eventTotalDays) {
    position = "none";
  } else if (isSameDay(itemStart, itemEnd)) {
    position = "none";
  } else if (isSameDay(cellDate, itemStart)) {
    position = "first";
  } else if (isSameDay(cellDate, itemEnd)) {
    position = "last";
  } else {
    position = "middle";
  }

  const renderBadgeText = ["first", "none"].includes(position);

  const color = (badgeVariant === "dot" ? `${event.color}-dot` : event.color) as VariantProps<typeof eventBadgeVariants>["color"];

  const eventBadgeClasses = cn(eventBadgeVariants({ color, multiDayPosition: position, className }));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.currentTarget instanceof HTMLElement) e.currentTarget.click();
    }
  };

  return (
      <EventDetailsDialog event={event}>
        <div role="button" tabIndex={renderBadgeText ? 0 : -1} aria-label={renderBadgeText ? undefined : event.title} className={eventBadgeClasses} onKeyDown={handleKeyDown}>
          <div className="flex items-center gap-1.5 truncate">
            {!["middle", "last"].includes(position) && ["mixed", "dot"].includes(badgeVariant) && (
              <svg width="8" height="8" viewBox="0 0 8 8" className="event-dot shrink-0">
                <circle cx="4" cy="4" r="4" />
              </svg>
            )}

            {renderBadgeText && (
              <p className="flex-1 truncate font-semibold">
                {eventCurrentDay && (
                  <span className="text-xs">
                    {t.dayOf(eventCurrentDay, eventTotalDays ?? eventCurrentDay)}
                  </span>
                )}
                {event.title}
              </p>
            )}
          </div>

          {renderBadgeText && <span>{format(new Date(event.startDate), t.time, { locale: t.dfns })}</span>}
        </div>
      </EventDetailsDialog>
  );
}
