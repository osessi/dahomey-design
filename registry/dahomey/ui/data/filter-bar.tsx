/*
 * Filter bar: filters as chips, added from a two-step picker (field, then value).
 *
 * Press F (or the Filtrer button) and type: fields and, across the choice fields, matching
 * values come up together, so « gagné » adds « Étape est Gagné » in one Entrée. Every chip is
 * three controls: the operator (a menu of the operators of the field's type), the value (the
 * same picker, reopened) and a cross. The conditions are joined by AND; for OR and groups use
 * the filter builder, which shares the same model.
 */
"use client";

import { Menu } from "@base-ui/react/menu";
import { Popover } from "@base-ui/react/popover";
import { Command } from "cmdk";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Dot, FieldTypeIcon, FIELD, FOCUS, GHOST, Icon, Keys, LiveRegion, OPTION, POPUP, TOOL, useControllableState } from "./data-ui";
import {
  type FilterCondition,
  type FilterField,
  type FilterLocale,
  type Operator,
  OPERATORS,
  createCondition,
  describeValue,
  isUnary,
  operatorLabel,
  valueForOperator,
} from "./filters";
import { useHotkeys } from "./hotkeys";

export type FilterBarProps<Row> = {
  fields: FilterField<Row>[];
  value?: FilterCondition[];
  defaultValue?: FilterCondition[];
  onValueChange?: (conditions: FilterCondition[]) => void;
  locale?: FilterLocale;
  /** Key that opens the picker, outside text fields. Default « f »; false to disable. */
  hotkey?: string | false;
  /** Where the hotkey listens. Default: the whole window. */
  hotkeyScope?: React.RefObject<HTMLElement | null>;
  /** Shown after the chips: « 128 résultats ». */
  resultCount?: number;
  /** Extra controls after the chips. */
  children?: React.ReactNode;
  className?: string;
};

const T = {
  fr: {
    filter: "Filtrer",
    search: "Filtrer par…",
    fields: "Champs",
    values: "Valeurs",
    noField: "Aucun champ ne correspond",
    noValue: "Aucune valeur ne correspond",
    clear: "Effacer",
    remove: (f: string) => `Retirer le filtre ${f}`,
    op: (f: string) => `Opérateur du filtre ${f}`,
    value: (f: string) => `Valeur du filtre ${f}`,
    results: (n: number) => `${n.toLocaleString("fr-FR")} résultat${n > 1 ? "s" : ""}`,
    contains: (q: string) => `Contient « ${q} »`,
    is: (q: string) => `Est « ${q} »`,
    typeText: "Tape un texte…",
    typeNumber: "Tape un nombre…",
    today: "Aujourd'hui",
    last7: "7 derniers jours",
    last30: "30 derniers jours",
    thisMonth: "Ce mois-ci",
    past: "Avant aujourd'hui",
    future: "Après aujourd'hui",
    pickDate: "Date précise",
    yes: "Coché",
    no: "Non coché",
    back: "Retour aux champs",
    added: (f: string) => `Filtre ${f} ajouté`,
    removed: (f: string) => `Filtre ${f} retiré`,
    cleared: "Filtres effacés",
    filters: "Filtres actifs",
  },
  en: {
    filter: "Filter",
    search: "Filter by…",
    fields: "Fields",
    values: "Values",
    noField: "No matching field",
    noValue: "No matching value",
    clear: "Clear",
    remove: (f: string) => `Remove ${f} filter`,
    op: (f: string) => `${f} filter operator`,
    value: (f: string) => `${f} filter value`,
    results: (n: number) => `${n.toLocaleString("en-GB")} result${n > 1 ? "s" : ""}`,
    contains: (q: string) => `Contains “${q}”`,
    is: (q: string) => `Is “${q}”`,
    typeText: "Type some text…",
    typeNumber: "Type a number…",
    today: "Today",
    last7: "Last 7 days",
    last30: "Last 30 days",
    thisMonth: "This month",
    past: "Before today",
    future: "After today",
    pickDate: "Exact date",
    yes: "Checked",
    no: "Not checked",
    back: "Back to fields",
    added: (f: string) => `${f} filter added`,
    removed: (f: string) => `${f} filter removed`,
    cleared: "Filters cleared",
    filters: "Active filters",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const asList = (v: unknown) => (Array.isArray(v) ? v.map(String) : v === undefined || v === null || v === "" ? [] : [String(v)]);

export function FilterBar<Row>({
  fields,
  value,
  defaultValue,
  onValueChange,
  locale = "fr",
  hotkey = "f",
  hotkeyScope,
  resultCount,
  children,
  className,
}: FilterBarProps<Row>) {
  const t = T[locale];
  const [conditions, setConditions] = useControllableState(value, defaultValue ?? [], onValueChange);
  const [open, setOpen] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const byId = React.useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  useHotkeys(hotkey ? [{ keys: hotkey, run: () => setOpen(true) }] : [], { target: hotkeyScope, enabled: !!hotkey });

  const update = (id: string, patch: Partial<FilterCondition>) => setConditions(conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const remove = (id: string) => {
    const c = conditions.find((x) => x.id === id);
    setConditions(conditions.filter((x) => x.id !== id));
    if (c) setAnnounce(t.removed(byId.get(c.field)?.label ?? c.field));
  };
  const add = (condition: FilterCondition) => {
    setConditions([...conditions, condition]);
    setAnnounce(t.added(byId.get(condition.field)?.label ?? condition.field));
  };

  return (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)} data-slot="filter-bar">
      <LiveRegion message={announce} />
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger ref={triggerRef} className={cn(TOOL, FOCUS)} aria-keyshortcuts={hotkey ? hotkey.toUpperCase() : undefined}>
          <Icon.filter className="text-muted-foreground" />
          {t.filter}
          {hotkey && <Keys keys={hotkey} className="ml-0.5 max-sm:hidden" />}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <Popover.Popup className={cn(POPUP, "w-[min(300px,calc(100vw-1.5rem))] overflow-hidden")} aria-label={t.filter}>
              <AddPicker
                fields={fields}
                locale={locale}
                onAdd={(c, close) => {
                  add(c);
                  if (close) setOpen(false);
                }}
                onUpdate={(c, close) => {
                  setConditions((list) => list.map((x) => (x.id === c.id ? c : x)));
                  if (close) setOpen(false);
                }}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      {conditions.length > 0 && (
        <ul aria-label={t.filters} className="contents">
          {conditions.map((c) => {
            const field = byId.get(c.field);
            if (!field) return null;
            return (
              <li key={c.id} className="contents">
                <Chip condition={c} field={field} locale={locale} onChange={(patch) => update(c.id, patch)} onRemove={() => remove(c.id)} />
              </li>
            );
          })}
        </ul>
      )}
      {conditions.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setConditions([]);
            setAnnounce(t.cleared);
            triggerRef.current?.focus();
          }}
          className={cn(GHOST, FOCUS, "h-7 px-2 text-[12px]")}
        >
          {t.clear}
        </button>
      )}
      {resultCount !== undefined && conditions.length > 0 && <span className="px-1 text-[12px] text-muted-foreground tabular-nums">{t.results(resultCount)}</span>}
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- chip */

const SEG =
  "inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 bg-surface-2 px-2 text-[12px] transition-colors duration-100 hover:bg-surface-3 data-popup-open:bg-surface-3 focus-visible:z-[1] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none";

function Chip<Row>({
  condition,
  field,
  locale,
  onChange,
  onRemove,
}: {
  condition: FilterCondition;
  field: FilterField<Row>;
  locale: FilterLocale;
  onChange: (patch: Partial<FilterCondition>) => void;
  onRemove: () => void;
}) {
  const t = T[locale];
  const [editing, setEditing] = React.useState(false);
  const count = asList(condition.value).length;
  const options = field.type === "select" || field.type === "multi" ? asList(condition.value).map((v) => field.options?.find((o) => o.value === v)) : [];
  return (
    <span className="inline-flex max-w-full items-center gap-px overflow-hidden rounded-md" data-slot="filter-chip">
      <span className={cn(SEG, "cursor-default text-muted-foreground hover:bg-surface-2")}>
        <FieldTypeIcon type={field.type} className="size-3.5" />
        <span className="truncate">{field.label}</span>
      </span>
      <Menu.Root>
        <Menu.Trigger className={cn(SEG, "text-muted-foreground")} aria-label={`${t.op(field.label)} : ${operatorLabel(condition.op, locale, count)}`}>
          {operatorLabel(condition.op, locale, count)}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <Menu.Popup className={cn(POPUP, "w-48 p-1")}>
              <Menu.RadioGroup value={condition.op} onValueChange={(op: Operator) => onChange({ op, value: valueForOperator(condition, op) })}>
                {OPERATORS[field.type].map((op) => (
                  <Menu.RadioItem key={op} value={op} className={cn(OPTION, "pl-7")}>
                    <Menu.RadioItemIndicator className="absolute left-2 flex text-primary">
                      <Icon.check className="size-3.5" />
                    </Menu.RadioItemIndicator>
                    {operatorLabel(op, locale, Math.max(1, count))}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {!isUnary(condition.op) && (
        <Popover.Root open={editing} onOpenChange={setEditing}>
          <Popover.Trigger className={cn(SEG, "max-w-[220px] font-medium text-foreground")} aria-label={`${t.value(field.label)} : ${describeValue(condition, field as FilterField<unknown>, locale)}`}>
            {options.length > 0 && (
              <span className="flex -space-x-0.5">
                {options.slice(0, 3).map((o, i) => (
                  <Dot key={i} color={o?.color} className="ring-2 ring-surface-2" />
                ))}
              </span>
            )}
            <span className="truncate">{describeValue(condition, field as FilterField<unknown>, locale)}</span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
              <Popover.Popup className={cn(POPUP, "w-[min(280px,calc(100vw-1.5rem))] overflow-hidden")} aria-label={t.value(field.label)}>
                <ValuePicker
                  field={field}
                  condition={condition}
                  locale={locale}
                  onPick={(patch, close) => {
                    onChange(patch);
                    if (close) setEditing(false);
                  }}
                />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
      <button type="button" onClick={onRemove} aria-label={t.remove(field.label)} className={cn(SEG, "px-1.5 text-muted-foreground hover:text-foreground")}>
        <Icon.close className="size-3.5" />
      </button>
    </span>
  );
}

/* --------------------------------------------------------------- pickers */

const LIST = "max-h-[min(320px,calc(var(--available-height,400px)-56px))] overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]";
const INPUT = "h-10 w-full bg-transparent px-3 text-[13px] text-foreground outline-none placeholder:text-muted-foreground";
const GROUP = "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-[0.05em] [&_[cmdk-group-heading]]:text-[var(--faint,var(--muted-foreground))] [&_[cmdk-group-heading]]:uppercase";

/** Step one: a field (or, typing, a value of a choice field directly). Step two: its value. */
function AddPicker<Row>({
  fields,
  locale,
  onAdd,
  onUpdate,
}: {
  fields: FilterField<Row>[];
  locale: FilterLocale;
  onAdd: (c: FilterCondition, close: boolean) => void;
  onUpdate: (c: FilterCondition, close: boolean) => void;
}) {
  const t = T[locale];
  const [field, setField] = React.useState<FilterField<Row> | null>(null);
  const [draft, setDraft] = React.useState<FilterCondition | null>(null);
  const [query, setQuery] = React.useState("");

  if (field) {
    return (
      <div>
        <button
          type="button"
          onClick={() => {
            setField(null);
            setDraft(null);
          }}
          className="flex h-8 w-full cursor-pointer items-center gap-1.5 px-3 text-[12px] text-muted-foreground hover:text-foreground focus-visible:bg-accent focus-visible:outline-none"
        >
          <Icon.chevronLeft className="size-3.5" />
          {t.back}
          <span className="ml-auto inline-flex items-center gap-1 text-foreground">
            <FieldTypeIcon type={field.type} className="size-3.5" />
            {field.label}
          </span>
        </button>
        <div className="h-px bg-border" />
        <ValuePicker
          field={field}
          condition={draft ?? createCondition(field as FilterField<unknown>)}
          locale={locale}
          onPick={(patch, close) => {
            const base = draft ?? createCondition(field as FilterField<unknown>);
            const next = { ...base, ...patch };
            // Several values of a choice field build one chip: create it once, then update it.
            if (!draft) onAdd(next, close);
            else onUpdate(next, close);
            setDraft(next);
          }}
          onBack={() => {
            setField(null);
            setDraft(null);
          }}
        />
      </div>
    );
  }

  const choiceFields = fields.filter((f) => (f.type === "select" || f.type === "multi") && f.options?.length);
  return (
    <Command label={t.filter} loop className={GROUP}>
      <div className="flex items-center gap-2 pl-3 shadow-[inset_0_-1px_0_var(--border)]">
        <Icon.search className="text-muted-foreground" />
        <Command.Input autoFocus value={query} onValueChange={setQuery} placeholder={t.search} className={cn(INPUT, "pl-0")} />
      </div>
      <Command.List className={LIST}>
        <Command.Empty className="px-3 py-6 text-center text-[13px] text-muted-foreground">{t.noField}</Command.Empty>
        <Command.Group heading={t.fields}>
          {fields.map((f) => (
            <Command.Item key={f.id} value={`field:${f.id}`} keywords={[f.label]} onSelect={() => setField(f)} className={OPTION}>
              <FieldTypeIcon type={f.type} />
              <span className="flex-1 truncate">{f.label}</span>
              <Icon.chevronRight className="size-3.5 text-muted-foreground" />
            </Command.Item>
          ))}
        </Command.Group>
        {query.trim().length > 0 && (
          <Command.Group heading={t.values}>
            {choiceFields.flatMap((f) =>
              f.options!.map((o) => (
                <Command.Item
                  key={`${f.id}:${o.value}`}
                  value={`value:${f.id}:${o.value}`}
                  keywords={[o.label]}
                  onSelect={() => onAdd({ ...createCondition(f as FilterField<unknown>), value: [o.value] }, true)}
                  className={OPTION}
                >
                  <Dot color={o.color} />
                  <span className="truncate">{o.label}</span>
                  <span className="ml-auto truncate text-[12px] text-muted-foreground">{f.label}</span>
                </Command.Item>
              )),
            )}
          </Command.Group>
        )}
      </Command.List>
    </Command>
  );
}

/**
 * The value of one condition, by field type: options to tick, a text or a number to type,
 * date presets or an exact date, checked or not.
 */
export function ValuePicker<Row>({
  field,
  condition,
  locale = "fr",
  onPick,
  onBack,
}: {
  field: FilterField<Row>;
  condition: FilterCondition;
  locale?: FilterLocale;
  /** A change; `close` is true when the pick ends the edit. */
  onPick: (patch: Partial<FilterCondition>, close: boolean) => void;
  /** Backspace in an empty search goes back a step. */
  onBack?: () => void;
}) {
  const t = T[locale];
  const [query, setQuery] = React.useState("");
  const backKey = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && query === "" && onBack) {
      e.preventDefault();
      onBack();
    }
  };

  if (field.type === "select" || field.type === "multi") {
    const chosen = asList(condition.value);
    return (
      <Command label={field.label} loop>
        <Command.Input autoFocus value={query} onValueChange={setQuery} onKeyDown={backKey} placeholder={`${field.label}…`} className={cn(INPUT, "shadow-[inset_0_-1px_0_var(--border)]")} />
        <Command.List className={LIST} aria-multiselectable="true">
          <Command.Empty className="px-3 py-6 text-center text-[13px] text-muted-foreground">{t.noValue}</Command.Empty>
          {(field.options ?? []).map((o) => {
            const on = chosen.includes(o.value);
            return (
              <Command.Item
                key={o.value}
                value={o.value}
                keywords={[o.label]}
                aria-selected={on}
                onSelect={() => {
                  const next = on ? chosen.filter((v) => v !== o.value) : [...chosen, o.value];
                  onPick({ value: next }, false);
                }}
                className={OPTION}
              >
                <span
                  aria-hidden="true"
                  className={cn("grid size-4 place-content-center rounded-[4px] transition-colors", on ? "bg-primary text-primary-foreground" : "bg-input")}
                >
                  {on && <Icon.check className="size-3" />}
                </span>
                <Dot color={o.color} />
                <span className="truncate">{o.label}</span>
              </Command.Item>
            );
          })}
        </Command.List>
      </Command>
    );
  }

  if (field.type === "boolean") {
    return (
      <Command label={field.label} loop>
        <Command.List className={LIST}>
          <Command.Item value="yes" onSelect={() => onPick({ op: "is_true", value: undefined }, true)} className={OPTION}>
            <Icon.check className="text-muted-foreground" />
            {t.yes}
          </Command.Item>
          <Command.Item value="no" onSelect={() => onPick({ op: "is_false", value: undefined }, true)} className={OPTION}>
            <Icon.minus className="text-muted-foreground" />
            {t.no}
          </Command.Item>
        </Command.List>
      </Command>
    );
  }

  if (field.type === "date") {
    const today = new Date();
    const presets: { label: string; op: Operator; value: unknown }[] = [
      { label: t.today, op: "on", value: dayKey(today) },
      { label: t.last7, op: "between", value: [dayKey(addDays(today, -6)), dayKey(today)] },
      { label: t.last30, op: "between", value: [dayKey(addDays(today, -29)), dayKey(today)] },
      { label: t.thisMonth, op: "between", value: [dayKey(new Date(today.getFullYear(), today.getMonth(), 1)), dayKey(new Date(today.getFullYear(), today.getMonth() + 1, 0))] },
      { label: t.past, op: "before", value: dayKey(today) },
      { label: t.future, op: "after", value: dayKey(today) },
    ];
    return (
      <div>
        <Command label={field.label} loop>
          <Command.List className={LIST}>
            {presets.map((p) => (
              <Command.Item key={p.label} value={p.label} onSelect={() => onPick({ op: p.op, value: p.value }, true)} className={OPTION}>
                <Icon.calendar className="text-muted-foreground" />
                {p.label}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
        <label className="flex items-center gap-2 px-3 pt-1 pb-3 text-[12px] text-muted-foreground shadow-[inset_0_1px_0_var(--border)]">
          <span className="shrink-0 pt-2">{t.pickDate}</span>
          <input
            type="date"
            defaultValue={typeof condition.value === "string" ? condition.value : ""}
            onChange={(e) => e.currentTarget.value && onPick({ op: condition.op === "between" ? "on" : condition.op, value: e.currentTarget.value }, false)}
            className={cn(FIELD, "mt-2 h-8 [color-scheme:inherit]")}
          />
        </label>
      </div>
    );
  }

  // text and number: what is typed is the value.
  const isNumber = field.type === "number";
  const n = Number(query.replace(/\s/g, "").replace(",", "."));
  const validNumber = query.trim() !== "" && Number.isFinite(n);
  const ops: Operator[] = isNumber ? ["eq", "gt", "lt", "gte", "lte"] : ["contains", "is", "starts_with", "not_contains"];
  return (
    <Command label={field.label} loop shouldFilter={false}>
      <Command.Input
        autoFocus
        value={query}
        onValueChange={setQuery}
        onKeyDown={backKey}
        inputMode={isNumber ? "decimal" : undefined}
        placeholder={isNumber ? t.typeNumber : t.typeText}
        className={cn(INPUT, "shadow-[inset_0_-1px_0_var(--border)]")}
      />
      <Command.List className={LIST}>
        {query.trim() === "" ? (
          <p className="px-3 py-4 text-[12px] text-muted-foreground">{isNumber ? t.typeNumber : t.typeText}</p>
        ) : (
          ops.map((op) => (
            <Command.Item
              key={op}
              value={op}
              disabled={isNumber && !validNumber}
              onSelect={() => onPick({ op, value: isNumber ? n : query.trim() }, true)}
              className={OPTION}
            >
              <span className="w-24 shrink-0 text-muted-foreground">{operatorLabel(op, locale)}</span>
              <span className="truncate font-medium">{isNumber ? (validNumber ? n.toLocaleString(locale === "fr" ? "fr-FR" : "en-GB") : "…") : `« ${query.trim()} »`}</span>
            </Command.Item>
          ))
        )}
      </Command.List>
    </Command>
  );
}
