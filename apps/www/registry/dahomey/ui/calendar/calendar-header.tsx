/*
 * The header of a calendar view: its title (month, week or day), today, previous and next,
 * and an optional slot for more controls (a view switch, a create button).
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { CalendarLocale } from "./calendar-core";
import { strings } from "./calendar-i18n";
import { IconButton, Icons, ToolbarButton } from "./calendar-ui";

export function CalendarHeader({
  title,
  subtitle,
  locale = "fr",
  onToday,
  onPrevious,
  onNext,
  todayDisabled,
  children,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  locale?: CalendarLocale;
  onToday: () => void;
  onPrevious: () => void;
  onNext: () => void;
  todayDisabled?: boolean;
  /** More controls, on the right. */
  children?: React.ReactNode;
  className?: string;
}) {
  const t = strings(locale);
  return (
    <div className={cn("@container flex flex-wrap items-center gap-x-3 gap-y-2", className)}>
      <div className="flex items-center gap-1">
        <ToolbarButton onClick={onToday} disabled={todayDisabled} className="bg-surface-2 hover:bg-surface-3">
          {t.today}
        </ToolbarButton>
        <IconButton label={t.previous} onClick={onPrevious}>
          {Icons.left()}
        </IconButton>
        <IconButton label={t.next} onClick={onNext}>
          {Icons.right()}
        </IconButton>
      </div>
      <h2 aria-live="polite" className="min-w-0 flex-1 truncate text-lg @max-[30rem]:order-first @max-[30rem]:basis-full font-semibold tracking-[-0.02em] @[36rem]:text-xl">
        {title}
        {subtitle && <span className="ml-2 text-sm font-normal text-muted-foreground">{subtitle}</span>}
      </h2>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}
