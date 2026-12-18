/*
 * DateRangePicker: a field that opens two months and a column of presets (last 7 days,
 * this month, last month…). A preset applies at once; days picked by hand apply with
 * « Appliquer ». Posts `name-from` and `name-to` as `yyyy-MM-dd` in a form.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { type DateRange, type RangePreset, dayKey, rangeLength, rangePresets } from "./calendar-core";
import { fmt, formatDate, strings } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, Icons, ToolbarButton, useCalendarSettings, useControllableState } from "./calendar-ui";
import { MiniCalendar } from "./mini-calendar";

export type DateRangePickerProps = CalendarBaseProps & {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange | null) => void;
  /** `true` (default) shows the built-in periods; or give your own. */
  presets?: boolean | RangePreset[];
  placeholder?: string;
  /** Form field name: posts `<name>-from` and `<name>-to`. */
  name?: string;
  min?: Date;
  max?: Date;
  isDisabled?: (day: Date) => boolean;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

export function DateRangePicker({
  value,
  defaultValue,
  onChange,
  presets = true,
  placeholder,
  name,
  min,
  max,
  isDisabled,
  disabled,
  id,
  className,
  ...rest
}: DateRangePickerProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(rest);
  const t = strings(locale);
  const [open, setOpen] = React.useState(false);
  const uid = React.useId();
  const triggerId = id ?? `${uid}-trigger`;
  const [range, setRange] = useControllableState<DateRange | null>(value, defaultValue ?? null, onChange);
  const [draft, setDraft] = React.useState<DateRange | null>(range);
  const [month, setMonth] = React.useState<Date>(() => range?.from ?? new Date());
  const list = presets === true ? (zone ? rangePresets(new Date(), locale, zone) : []) : presets || [];
  const same = (a: DateRange | null, b: DateRange | null) =>
    Boolean(a && b && zone && dayKey(a.from, zone) === dayKey(b.from, zone) && dayKey(a.to, zone) === dayKey(b.to, zone));

  const label = range && zone ? formatRange(range, locale, zone) : null;
  const activePreset = list.find((p) => same(p.range, range));

  return (
    <div className={cn("relative inline-flex w-full max-w-80", className)}>
      <Popover.Root
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (o) {
            setDraft(range);
            // Two months shown: the picked range's end month on the right.
            const base = range?.from ?? new Date();
            setMonth(range && zone && dayKey(range.to, zone).slice(0, 7) !== dayKey(range.from, zone).slice(0, 7) ? range.from : shiftBack(base));
          }
        }}
      >
        <Popover.Trigger
          id={triggerId}
          disabled={disabled}
          aria-labelledby={rest["aria-labelledby"] ? `${rest["aria-labelledby"]} ${triggerId}` : undefined}
          className={cn(FIELD, "flex h-10 cursor-pointer items-center gap-2 px-3 text-left", !label && "text-muted-foreground")}
        >
          {rest["aria-label"] && <span className="sr-only">{`${rest["aria-label"]} : `}</span>}
          {Icons.calendar("text-muted-foreground")}
          <span className="min-w-0 flex-1 truncate">{activePreset ? activePreset.label : (label ?? placeholder ?? t.chooseRange)}</span>
          {activePreset && label && <span className="hidden shrink-0 text-[12px] text-muted-foreground sm:inline">{label}</span>}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} collisionPadding={8} className="z-50">
            <Popover.Popup
              aria-label={t.chooseRange}
              className={cn(
                "flex max-w-[calc(100vw-16px)] origin-(--transform-origin) flex-col rounded-xl bg-popover text-popover-foreground ring-1 ring-border outline-none",
                "transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <div className="flex flex-col-reverse sm:flex-row">
                {list.length > 0 && (
                  <ul
                    aria-label={t.presets}
                    className="flex gap-1 overflow-x-auto p-2 [scrollbar-width:none] sm:w-44 sm:flex-col sm:overflow-visible sm:p-3 sm:shadow-[inset_-1px_0_0_var(--border)]"
                  >
                    {list.map((p) => (
                      <li key={p.id} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={same(p.range, draft)}
                          onClick={() => {
                            setDraft(p.range);
                            setRange(p.range);
                            setOpen(false);
                          }}
                          className={cn(
                            "flex h-8 w-full cursor-pointer items-center rounded-md px-2.5 text-left text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-foreground",
                            FOCUS_RING,
                          )}
                        >
                          {p.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="p-3">
                  <MiniCalendar
                    mode="range"
                    locale={locale}
                    timeZone={zone}
                    weekStartsOn={weekStartsOn}
                    numberOfMonths={2}
                    value={draft}
                    onChange={setDraft}
                    month={month}
                    onMonthChange={setMonth}
                    min={min}
                    max={max}
                    isDisabled={isDisabled}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-2.5 shadow-[inset_0_1px_0_var(--border)]">
                <p className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground" aria-live="polite">
                  {draft && zone ? (
                    <>
                      <span className="text-foreground">{formatRange(draft, locale, zone)}</span> · {t.days(rangeLength(draft, zone))}
                    </>
                  ) : (
                    t.chooseRange
                  )}
                </p>
                <ToolbarButton onClick={() => setOpen(false)}>{t.cancel}</ToolbarButton>
                <ToolbarButton
                  disabled={!draft}
                  onClick={() => {
                    setRange(draft);
                    setOpen(false);
                  }}
                  className="bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]"
                >
                  {t.apply}
                </ToolbarButton>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {name && (
        <>
          <input type="hidden" name={`${name}-from`} value={range && zone ? dayKey(range.from, zone) : ""} />
          <input type="hidden" name={`${name}-to`} value={range && zone ? dayKey(range.to, zone) : ""} />
        </>
      )}
    </div>
  );
}

function shiftBack(date: Date) {
  const d = new Date(date);
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return d;
}

/** `1 – 7 déc. 2026`, `28 nov. – 4 déc. 2026`. */
export function formatRange(range: DateRange, locale: "fr" | "en", zone?: string): string {
  const a = dayKey(range.from, zone);
  const b = dayKey(range.to, zone);
  if (a === b) return formatDate(range.from, locale, zone);
  if (a.slice(0, 4) !== b.slice(0, 4)) return `${formatDate(range.from, locale, zone)} – ${formatDate(range.to, locale, zone)}`;
  if (a.slice(0, 7) !== b.slice(0, 7))
    return `${fmt(range.from, locale, zone, { day: "numeric", month: "short" })} – ${formatDate(range.to, locale, zone)}`;
  return `${fmt(range.from, locale, zone, { day: "numeric" })} – ${formatDate(range.to, locale, zone)}`;
}

export type { DateRange };
