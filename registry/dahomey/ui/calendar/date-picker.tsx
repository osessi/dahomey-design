/*
 * DatePicker: a field that opens a month to pick a day, with presets (today, tomorrow,
 * next Monday…). Controlled or not; posts `yyyy-MM-dd` under `name` in a form.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { dayKey, dayStart, inZone, shiftDays } from "./calendar-core";
import { fmt, strings } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, Icons, useCalendarSettings, useControllableState } from "./calendar-ui";
import { MiniCalendar } from "./mini-calendar";

export type DatePreset = { label: string; date: Date };

export type DatePickerProps = CalendarBaseProps & {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  /** Shortcuts beside the month. `true` (default) shows today, tomorrow, next Monday and in a week. */
  presets?: boolean | DatePreset[];
  placeholder?: string;
  /** Form field name: the day is posted as `yyyy-MM-dd`. */
  name?: string;
  min?: Date;
  max?: Date;
  isDisabled?: (day: Date) => boolean;
  /** Show a button to empty the field. */
  clearable?: boolean;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

export function defaultDatePresets(today: Date, locale: "fr" | "en", zone?: string): DatePreset[] {
  const t = dayStart(today, zone);
  const wd = inZone(t, zone).getDay();
  const toMonday = ((8 - wd) % 7) || 7;
  const fr = locale === "fr";
  return [
    { label: fr ? "Aujourd'hui" : "Today", date: t },
    { label: fr ? "Demain" : "Tomorrow", date: shiftDays(t, 1, zone) },
    { label: fr ? "Lundi prochain" : "Next Monday", date: shiftDays(t, toMonday, zone) },
    { label: fr ? "Dans une semaine" : "In a week", date: shiftDays(t, 7, zone) },
    { label: fr ? "Dans un mois" : "In a month", date: shiftDays(t, 30, zone) },
  ];
}

export function DatePicker({
  value,
  defaultValue,
  onChange,
  presets = true,
  placeholder,
  name,
  min,
  max,
  isDisabled,
  clearable,
  disabled,
  id,
  className,
  ...rest
}: DatePickerProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(rest);
  const t = strings(locale);
  const [open, setOpen] = React.useState(false);
  const uid = React.useId();
  const triggerId = id ?? `${uid}-trigger`;
  const [date, setDate] = useControllableState<Date | null>(value, defaultValue ?? null, onChange);
  const [month, setMonth] = React.useState<Date>(() => date ?? new Date());
  const list = presets === true ? (zone ? defaultDatePresets(new Date(), locale, zone) : []) : presets || [];

  const choose = (d: Date | null) => {
    setDate(d);
    setOpen(false);
  };

  const label = date && zone ? fmt(date, locale, zone, { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div className={cn("relative inline-flex w-full max-w-72", className)}>
      <Popover.Root
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (o) setMonth(date ?? new Date());
        }}
      >
        <Popover.Trigger
          id={triggerId}
          disabled={disabled}
          aria-labelledby={rest["aria-labelledby"] ? `${rest["aria-labelledby"]} ${triggerId}` : undefined}
          className={cn(FIELD, "flex h-10 cursor-pointer items-center gap-2 px-3 text-left", clearable && date && "pr-9", !label && "text-muted-foreground")}
        >
          {rest["aria-label"] && <span className="sr-only">{`${rest["aria-label"]} : `}</span>}
          {Icons.calendar("text-muted-foreground")}
          <span className="min-w-0 flex-1 truncate first-letter:uppercase">{label ?? placeholder ?? t.chooseDate}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <Popover.Popup
              aria-label={t.chooseDate}
              className={cn(
                "flex origin-(--transform-origin) flex-col-reverse gap-2 rounded-xl bg-popover p-3 text-popover-foreground ring-1 ring-border outline-none sm:flex-row",
                "transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              {list.length > 0 && (
                <ul aria-label={t.presets} className="flex flex-wrap gap-1 sm:w-36 sm:flex-col sm:flex-nowrap sm:pr-2 sm:shadow-[inset_-1px_0_0_var(--border)]">
                  {list.map((p) => {
                    const on = date && zone ? dayKey(date, zone) === dayKey(p.date, zone) : false;
                    return (
                      <li key={p.label}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => choose(p.date)}
                          className={cn(
                            "flex h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-left text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground",
                            FOCUS_RING,
                          )}
                        >
                          {p.label}
                          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                            {zone ? fmt(p.date, locale, zone, { day: "numeric", month: "short" }).replace(".", "") : ""}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <MiniCalendar
                locale={locale}
                timeZone={zone}
                weekStartsOn={weekStartsOn}
                value={date}
                onChange={(d) => choose(d)}
                month={month}
                onMonthChange={setMonth}
                min={min}
                max={max}
                isDisabled={isDisabled}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {clearable && date && (
        <button
          type="button"
          aria-label={t.clear}
          onClick={() => setDate(null)}
          className={cn("absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground", FOCUS_RING)}
        >
          {Icons.close("size-3.5")}
        </button>
      )}
      {name && <input type="hidden" name={name} value={date && zone ? dayKey(date, zone) : ""} />}
    </div>
  );
}
