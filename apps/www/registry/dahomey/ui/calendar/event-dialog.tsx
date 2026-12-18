/*
 * EventDialog: create or edit an event. Title, day, start and end (or all day), repeat,
 * colour, guests, place and notes. Deleting a repeat asks: this one, or the whole series.
 */
"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Select } from "@base-ui/react/select";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type EventColor,
  type Occurrence,
  type Recurrence,
  type WeekDay,
  atMinutes,
  dayKey,
  dayStart,
  minutesOfDay,
  newEventId,
  shiftDays,
} from "./calendar-core";
import { describeRecurrence, formatDuration, strings } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, Icons, ToolbarButton, eventColorValue, useCalendarSettings, useControllableState } from "./calendar-ui";
import { DatePicker } from "./date-picker";

export type EventColorOption = { value: EventColor; label: string };

export type EventDialogProps = CalendarBaseProps & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The event to edit. Leave it out to create one. */
  event?: CalendarEvent | null;
  /** The occurrence clicked, for a repeat (« delete this one »). */
  occurrence?: Occurrence | null;
  /** Prefill for a new event (from a drag on the grid). */
  draft?: Partial<CalendarEvent> | null;
  onSave?: (event: CalendarEvent) => void;
  /** `occurrence`: skip only the clicked one; `series`: the whole event. */
  onDelete?: (event: CalendarEvent, scope: "occurrence" | "series", occurrence?: Occurrence | null) => void;
  /** Colour choices. Default: the theme's three colours and neutral. */
  colors?: EventColorOption[];
  /** An element that opens the dialog. */
  trigger?: React.ReactElement;
};

type RepeatChoice = "none" | "daily" | "weekly" | "weekdays" | "monthly" | "yearly" | "custom";

type Form = {
  title: string;
  day: Date;
  endDay: Date;
  startMin: number;
  endMin: number;
  allDay: boolean;
  repeat: RepeatChoice;
  custom?: Recurrence;
  color: EventColor;
  guests: string[];
  location: string;
  description: string;
};

const DEFAULT_COLORS = (fr: boolean): EventColorOption[] => [
  { value: "primary", label: fr ? "Couleur principale" : "Primary" },
  { value: "brand-2", label: fr ? "Deuxième couleur" : "Second colour" },
  { value: "brand-3", label: fr ? "Troisième couleur" : "Third colour" },
  { value: "neutral", label: fr ? "Neutre" : "Neutral" },
];

function ruleOf(choice: RepeatChoice, custom?: Recurrence): Recurrence | undefined {
  switch (choice) {
    case "none":
      return undefined;
    case "weekdays":
      return { freq: "weekly", byWeekday: [1, 2, 3, 4, 5] as WeekDay[] };
    case "custom":
      return custom;
    default:
      return { freq: choice };
  }
}

function choiceOf(rule?: Recurrence): RepeatChoice {
  if (!rule) return "none";
  const simple = (rule.interval ?? 1) === 1 && !rule.count && !rule.until && !rule.exdates?.length;
  if (!simple) return "custom";
  if (rule.freq === "weekly" && rule.byWeekday?.length === 5 && [1, 2, 3, 4, 5].every((d) => rule.byWeekday!.includes(d as WeekDay))) return "weekdays";
  if (rule.freq === "weekly" && rule.byWeekday && rule.byWeekday.length > 1) return "custom";
  return rule.freq;
}

export function EventDialog({
  open,
  defaultOpen,
  onOpenChange,
  event,
  occurrence,
  draft,
  onSave,
  onDelete,
  colors,
  trigger,
  ...base
}: EventDialogProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const fr = locale === "fr";
  const [isOpen, setOpen] = useControllableState<boolean>(open, defaultOpen ?? false, onOpenChange);
  const palette = colors ?? DEFAULT_COLORS(fr);
  const editing = Boolean(event);
  const [form, setForm] = React.useState<Form | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const titleRef = React.useRef<HTMLInputElement>(null);

  // Fill the form each time the dialog opens (state adjusted during render, not in an effect).
  const signature: unknown = isOpen && zone ? (event ?? draft ?? "new") : null;
  const [filledFor, setFilledFor] = React.useState<unknown>(null);
  if (signature !== filledFor) {
    setFilledFor(signature);
    setError(null);
    setConfirmDelete(false);
    if (signature) {
      const src = event ?? draft ?? {};
      const now = new Date();
      const start = src.start ?? atMinutes(now, Math.min(23 * 60, (Math.floor(minutesOfDay(now, zone) / 30) + 1) * 30), zone);
      const end = src.end ?? new Date(start.getTime() + 3_600_000);
      const allDay = Boolean(src.allDay);
      setForm({
        title: src.title ?? "",
        day: dayStart(start, zone),
        endDay: allDay ? dayStart(shiftDays(end, -1, zone), zone) : dayStart(start, zone),
        startMin: allDay ? 9 * 60 : minutesOfDay(start, zone),
        endMin: allDay ? 10 * 60 : minutesOfDay(end, zone),
        allDay,
        repeat: choiceOf(src.recurrence),
        custom: src.recurrence,
        color: src.color ?? palette[0].value,
        guests: src.guests ?? [],
        location: src.location ?? "",
        description: src.description ?? "",
      });
    }
  }

  const update = (patch: Partial<Form>) => setForm((f) => (f ? { ...f, ...patch } : f));

  const build = (f: Form): CalendarEvent | string => {
    let start: Date;
    let end: Date;
    if (f.allDay) {
      if (dayKey(f.endDay, zone) < dayKey(f.day, zone)) return fr ? "Le dernier jour doit suivre le premier." : "The last day must follow the first.";
      start = dayStart(f.day, zone);
      end = shiftDays(dayStart(f.endDay, zone), 1, zone);
    } else {
      start = atMinutes(f.day, f.startMin, zone);
      // An end at or before the start runs into the next day.
      end = f.endMin > f.startMin ? atMinutes(f.day, f.endMin, zone) : atMinutes(shiftDays(f.day, 1, zone), f.endMin, zone);
    }
    return {
      ...(event ?? {}),
      id: event?.id ?? newEventId(),
      title: f.title.trim(),
      start,
      end,
      allDay: f.allDay || undefined,
      color: f.color,
      guests: f.guests.length ? f.guests : undefined,
      location: f.location.trim() || undefined,
      description: f.description.trim() || undefined,
      recurrence: ruleOf(f.repeat, f.custom),
    };
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const result = build(form);
    if (typeof result === "string") return setError(result);
    onSave?.(result);
    setOpen(false);
  };

  const recurring = Boolean(event?.recurrence);
  const start = form ? (form.allDay ? dayStart(form.day, zone) : atMinutes(form.day, form.startMin, zone)) : new Date();
  const weekdayName = zone ? describeRecurrence({ freq: "weekly" }, start, locale, zone) : "";
  const repeatOptions: { value: RepeatChoice; label: string }[] = [
    { value: "none", label: fr ? "Ne se répète pas" : "Does not repeat" },
    { value: "daily", label: fr ? "Tous les jours" : "Daily" },
    { value: "weekly", label: weekdayName },
    { value: "weekdays", label: fr ? "Tous les jours ouvrés (lun. – ven.)" : "Every weekday (Mon – Fri)" },
    { value: "monthly", label: zone ? describeRecurrence({ freq: "monthly" }, start, locale, zone) : "" },
    { value: "yearly", label: zone ? describeRecurrence({ freq: "yearly" }, start, locale, zone) : "" },
    ...(form?.custom && form.repeat === "custom" ? [{ value: "custom" as const, label: describeRecurrence(form.custom, start, locale, zone) }] : []),
  ];

  const duration = form && !form.allDay ? (form.endMin > form.startMin ? form.endMin - form.startMin : form.endMin + 1440 - form.startMin) : 0;

  return (
    <Dialog.Root open={isOpen} onOpenChange={setOpen}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Dialog.Popup
          initialFocus={titleRef}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[520px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-popover text-popover-foreground outline-none",
            "transition-[opacity,translate,scale] duration-200 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:translate-y-[calc(-50%+8px)] data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
          )}
        >
          {form && zone && (
            <form onSubmit={submit} className="grid gap-4 p-5" noValidate>
              <div className="flex items-start gap-3">
                <Dialog.Title className="flex-1 text-[15px] font-semibold">{editing ? t.editEvent : t.newEvent}</Dialog.Title>
                <Dialog.Close aria-label={fr ? "Fermer" : "Close"} className={cn("-mt-1 -mr-1 grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground", FOCUS_RING)}>
                  {Icons.close()}
                </Dialog.Close>
              </div>

              <input
                ref={titleRef}
                value={form.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder={fr ? "Ajouter un titre" : "Add a title"}
                aria-label={fr ? "Titre" : "Title"}
                className={cn(FIELD, "h-11 px-3 text-[17px] font-semibold placeholder:font-normal")}
              />

              <Row icon={Icons.clock()} label={fr ? "Quand" : "When"}>
                <div className="grid gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <DatePicker
                      locale={locale}
                      timeZone={zone}
                      weekStartsOn={weekStartsOn}
                      value={form.day}
                      onChange={(d) => d && update({ day: d, endDay: dayKey(form.endDay, zone) < dayKey(d, zone) ? d : form.endDay })}
                      presets={false}
                      aria-label={form.allDay ? (fr ? "Premier jour" : "First day") : fr ? "Jour" : "Day"}
                      className="w-auto min-w-44 flex-1"
                    />
                    {form.allDay ? (
                      <>
                        <span className="text-muted-foreground" aria-hidden="true">
                          –
                        </span>
                        <DatePicker
                          locale={locale}
                          timeZone={zone}
                          weekStartsOn={weekStartsOn}
                          value={form.endDay}
                          onChange={(d) => d && update({ endDay: d })}
                          min={form.day}
                          presets={false}
                          aria-label={fr ? "Dernier jour" : "Last day"}
                          className="w-auto min-w-44 flex-1"
                        />
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <TimeSelect label={fr ? "Début" : "Start"} value={form.startMin} locale={locale} onChange={(m) => update({ startMin: m, endMin: (m + duration) % 1440 })} />
                        <span className="text-muted-foreground" aria-hidden="true">
                          –
                        </span>
                        <TimeSelect label={fr ? "Fin" : "End"} value={form.endMin} locale={locale} onChange={(m) => update({ endMin: m })} from={form.startMin} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <label className="flex cursor-pointer items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        checked={form.allDay}
                        onChange={(e) => update({ allDay: e.target.checked, endDay: form.day })}
                        className="size-4 cursor-pointer accent-[var(--primary)]"
                      />
                      {t.allDayLong}
                    </label>
                    {!form.allDay && (
                      <span className="text-[12px] text-muted-foreground tabular-nums">
                        {formatDuration(duration, locale)}
                        {form.endMin <= form.startMin ? (fr ? ", finit le lendemain" : ", ends the next day") : ""}
                      </span>
                    )}
                  </div>
                </div>
              </Row>

              <Row icon={Icons.repeat()} label={fr ? "Répétition" : "Repeat"}>
                <Select.Root
                  value={form.repeat}
                  items={repeatOptions}
                  onValueChange={(v) => update({ repeat: v as RepeatChoice })}
                >
                  <Select.Trigger aria-label={fr ? "Répétition" : "Repeat"} className={cn(FIELD, "flex h-10 cursor-pointer items-center justify-between gap-2 px-3 text-left")}>
                    <Select.Value className="flex-1 truncate" />
                    <Select.Icon className="text-muted-foreground">{Icons.down()}</Select.Icon>
                  </Select.Trigger>
                  <PopupList>
                    {repeatOptions.map((o) => (
                      <Item key={o.value} value={o.value}>
                        {o.label}
                      </Item>
                    ))}
                  </PopupList>
                </Select.Root>
              </Row>

              <Row icon={Icons.palette()} label={fr ? "Couleur" : "Colour"}>
                <div role="radiogroup" aria-label={fr ? "Couleur" : "Colour"} className="flex items-center gap-2">
                  {palette.map((c, i) => {
                    const on = form.color === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={c.label}
                        title={c.label}
                        tabIndex={on ? 0 : -1}
                        onClick={() => update({ color: c.value })}
                        onKeyDown={(e) => {
                          const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                          if (!d) return;
                          e.preventDefault();
                          const next = palette[(i + d + palette.length) % palette.length];
                          update({ color: next.value });
                          (e.currentTarget.parentElement?.children[(i + d + palette.length) % palette.length] as HTMLElement)?.focus();
                        }}
                        style={{ "--ev": eventColorValue(c.value) } as React.CSSProperties}
                        className={cn(
                          "grid size-7 cursor-pointer place-items-center rounded-full bg-[var(--ev)] transition-transform hover:scale-110 motion-reduce:transition-none",
                          on && "ring-2 ring-[var(--ev)] ring-offset-2 ring-offset-popover",
                          FOCUS_RING,
                        )}
                      />
                    );
                  })}
                </div>
              </Row>

              <Row icon={Icons.users()} label={fr ? "Invités" : "Guests"}>
                <GuestsInput value={form.guests} onChange={(guests) => update({ guests })} fr={fr} />
              </Row>

              <Row icon={Icons.pin()} label={fr ? "Lieu" : "Location"}>
                <input
                  value={form.location}
                  onChange={(e) => update({ location: e.target.value })}
                  placeholder={fr ? "Ajouter un lieu ou un lien de visio" : "Add a place or a video link"}
                  aria-label={fr ? "Lieu" : "Location"}
                  className={cn(FIELD, "h-10 px-3")}
                />
              </Row>

              <Row icon={Icons.text()} label={fr ? "Description" : "Description"}>
                <textarea
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  placeholder={fr ? "Ajouter une description" : "Add a description"}
                  aria-label={fr ? "Description" : "Description"}
                  rows={3}
                  className={cn(FIELD, "min-h-20 resize-y px-3 py-2.5")}
                />
              </Row>

              {error && (
                <p role="alert" className="text-[13px] text-destructive">
                  {error}
                </p>
              )}

              {confirmDelete && event ? (
                <div role="group" aria-label={fr ? "Supprimer l'événement" : "Delete event"} className="grid gap-2 rounded-lg bg-surface-2 p-3">
                  <p className="text-[13px] font-medium">{fr ? "Supprimer cet événement récurrent :" : "Delete this recurring event:"}</p>
                  <div className="flex flex-wrap gap-2">
                    <ToolbarButton
                      className="bg-[color-mix(in_srgb,var(--destructive)_14%,transparent)] text-[color-mix(in_srgb,var(--destructive)_65%,var(--foreground))]"
                      onClick={() => {
                        onDelete?.(event, "occurrence", occurrence);
                        setOpen(false);
                      }}
                    >
                      {fr ? "Cette occurrence" : "This event"}
                    </ToolbarButton>
                    <ToolbarButton
                      className="bg-[color-mix(in_srgb,var(--destructive)_14%,transparent)] text-[color-mix(in_srgb,var(--destructive)_65%,var(--foreground))]"
                      onClick={() => {
                        onDelete?.(event, "series", occurrence);
                        setOpen(false);
                      }}
                    >
                      {fr ? "Toute la série" : "All events"}
                    </ToolbarButton>
                    <ToolbarButton onClick={() => setConfirmDelete(false)}>{t.cancel}</ToolbarButton>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center gap-2 pt-1">
                {editing && onDelete && !confirmDelete && (
                  <ToolbarButton
                    className="text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] hover:bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)]"
                    onClick={() => (recurring ? setConfirmDelete(true) : (onDelete(event!, "series", occurrence), setOpen(false)))}
                  >
                    {Icons.trash()}
                    {fr ? "Supprimer" : "Delete"}
                  </ToolbarButton>
                )}
                <span className="flex-1" />
                <Dialog.Close render={<ToolbarButton />}>{t.cancel}</Dialog.Close>
                <button
                  type="submit"
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]",
                    FOCUS_RING,
                  )}
                >
                  {fr ? "Enregistrer" : "Save"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3">
      <span className="mt-3 grid place-items-center text-muted-foreground" title={label} aria-hidden="true">
        {icon}
      </span>
      {children}
    </div>
  );
}

function PopupList({ children }: { children: React.ReactNode }) {
  return (
    <Select.Portal>
      <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-[60] outline-none">
        <Select.Popup className="max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none">
          <Select.List>{children}</Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  );
}

function Item({ value, children }: { value: string | number; children: React.ReactNode }) {
  return (
    <Select.Item
      value={value}
      className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-[13px] outline-none select-none data-highlighted:bg-accent data-selected:font-semibold"
    >
      <Select.ItemText>{children}</Select.ItemText>
    </Select.Item>
  );
}

/** A time picked in 15-minute steps, typeahead included. `from` adds the length after each end time. */
function TimeSelect({ label, value, onChange, locale, from }: { label: string; value: number; onChange: (m: number) => void; locale: "fr" | "en"; from?: number }) {
  const items = React.useMemo(
    () =>
      Array.from({ length: 96 }, (_, i) => {
        const m = i * 15;
        const h = Math.floor(m / 60);
        const text = locale === "fr" ? `${String(h).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` : `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
        return { value: m, label: text };
      }),
    [locale],
  );
  const options = from === undefined ? items : [...items.filter((i) => i.value > from), ...items.filter((i) => i.value <= from)];
  return (
    <Select.Root value={value} items={items} onValueChange={(v) => onChange(Number(v))}>
      <Select.Trigger aria-label={label} className={cn(FIELD, "flex h-10 w-[92px] cursor-pointer items-center justify-center px-2 tabular-nums")}>
        <Select.Value />
      </Select.Trigger>
      <PopupList>
        {options.map((o) => (
          <Item key={o.value} value={o.value}>
            <span className="tabular-nums">{o.label}</span>
            {from !== undefined && (
              <span className="ml-auto pl-3 text-[11px] font-normal text-muted-foreground">
                {formatDuration(o.value > from ? o.value - from : o.value + 1440 - from, locale)}
              </span>
            )}
          </Item>
        ))}
      </PopupList>
    </Select.Root>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Guests as chips: type an address, Enter or comma adds it, Backspace removes the last. */
function GuestsInput({ value, onChange, fr }: { value: string[]; onChange: (v: string[]) => void; fr: boolean }) {
  const [text, setText] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const add = () => {
    const parts = text.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return false;
    const bad = parts.filter((p) => !EMAIL.test(p));
    const good = parts.filter((p) => EMAIL.test(p) && !value.includes(p));
    if (good.length) onChange([...value, ...good]);
    setText(bad.join(" "));
    setInvalid(bad.length > 0);
    return true;
  };
  return (
    <div className="grid gap-2">
      <input
        value={text}
        type="email"
        inputMode="email"
        aria-invalid={invalid || undefined}
        aria-label={fr ? "Ajouter des invités (e-mail)" : "Add guests (email)"}
        placeholder={fr ? "Ajouter des invités par e-mail" : "Add guests by email"}
        onChange={(e) => {
          setText(e.target.value);
          setInvalid(false);
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === ",") && text.trim()) {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => text.trim() && add()}
        className={cn(FIELD, "h-10 px-3")}
      />
      {invalid && <p className="text-[12px] text-destructive">{fr ? "Adresse e-mail non valide." : "Not a valid email address."}</p>}
      {value.length > 0 && (
        <ul aria-label={fr ? "Invités" : "Guests"} className="flex flex-wrap gap-1.5">
          {value.map((g) => (
            <li key={g} className="flex h-7 items-center gap-1.5 rounded-full bg-surface-2 pr-1 pl-1 text-[12px]">
              <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-[color-mix(in_srgb,var(--primary)_22%,transparent)] text-[10px] font-semibold uppercase">
                {g.charAt(0)}
              </span>
              <span className="max-w-48 truncate">{g}</span>
              <button
                type="button"
                aria-label={fr ? `Retirer ${g}` : `Remove ${g}`}
                onClick={() => onChange(value.filter((x) => x !== g))}
                className={cn("grid size-5 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground", FOCUS_RING)}
              >
                {Icons.close("size-3")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type { CalendarEvent, Occurrence };
