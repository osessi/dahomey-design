/*
 * Filter builder: « field / operator / value » rows joined by AND or OR, with sub-groups.
 *
 * The first row reads « Où », the second carries the group's AND/OR switch and the next ones
 * repeat it, the way Notion and Attio write a filter as a sentence. A sub-group is a tinted
 * block with its own switch. The operators follow the field's type (text, number, date,
 * choice, several choices, checkbox); changing the operator keeps the value when it still
 * makes sense. Same model as the filter bar: `applyFilters(rows, group, fields)`.
 */
"use client";

import { Popover } from "@base-ui/react/popover";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Dot, FieldTypeIcon, FIELD, FOCUS, GHOST, Icon, MiniSelect, POPUP, useControllableState } from "./data-ui";
import { ValuePicker } from "./filter-bar";
import {
  type Combinator,
  type FilterCondition,
  type FilterField,
  type FilterGroup,
  type FilterLocale,
  type FilterNode,
  type Operator,
  OPERATORS,
  addToGroup,
  createCondition,
  createGroup,
  describeValue,
  isUnary,
  operatorLabel,
  updateNode,
  valueForOperator,
} from "./filters";

export type FilterBuilderProps<Row> = {
  fields: FilterField<Row>[];
  value?: FilterGroup;
  defaultValue?: FilterGroup;
  onValueChange?: (group: FilterGroup) => void;
  locale?: FilterLocale;
  /** How deep groups may nest. Default 2 (the root and one level of sub-groups). */
  maxDepth?: number;
  /** Shown in the footer: « 128 résultats ». */
  resultCount?: number;
  className?: string;
};

const T = {
  fr: {
    where: "Où",
    and: "et",
    or: "ou",
    addCondition: "Ajouter une condition",
    addGroup: "Ajouter un groupe",
    remove: "Retirer la condition",
    removeGroup: "Retirer le groupe",
    field: "Champ",
    operator: "Opérateur",
    value: "Valeur",
    from: "de",
    to: "à",
    empty: "Aucun filtre. Ajoute une condition pour commencer.",
    group: "Groupe de conditions",
    results: (n: number) => `${n.toLocaleString("fr-FR")} résultat${n > 1 ? "s" : ""}`,
    combinator: "Liaison des conditions",
    builder: "Constructeur de filtres",
    choose: "Choisir…",
  },
  en: {
    where: "Where",
    and: "and",
    or: "or",
    addCondition: "Add condition",
    addGroup: "Add group",
    remove: "Remove condition",
    removeGroup: "Remove group",
    field: "Field",
    operator: "Operator",
    value: "Value",
    from: "from",
    to: "to",
    empty: "No filter. Add a condition to start.",
    group: "Condition group",
    results: (n: number) => `${n.toLocaleString("en-GB")} result${n > 1 ? "s" : ""}`,
    combinator: "How conditions combine",
    builder: "Filter builder",
    choose: "Choose…",
  },
};

export function FilterBuilder<Row>({ fields, value, defaultValue, onValueChange, locale = "fr", maxDepth = 2, resultCount, className }: FilterBuilderProps<Row>) {
  const t = T[locale];
  const [root, setRoot] = useControllableState<FilterGroup>(value, () => defaultValue ?? createGroup("and"), onValueChange);
  const byId = React.useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);
  const ctx: Ctx<Row> = {
    fields,
    byId,
    locale,
    maxDepth,
    replace: (id, node) => setRoot((r) => updateNode(r, id, node)),
    add: (groupId, node) => setRoot((r) => addToGroup(r, node, groupId)),
    setCombinator: (groupId, combinator) =>
      setRoot((r) => {
        if (r.id === groupId) return { ...r, combinator };
        const walk = (g: FilterGroup): FilterGroup => ({ ...g, children: g.children.map((c) => (c.kind === "group" ? (c.id === groupId ? { ...c, combinator } : walk(c)) : c)) });
        return walk(r);
      }),
  };

  return (
    <div className={cn("grid gap-2 rounded-xl bg-surface-1 p-3", className)} role="group" aria-label={t.builder} data-slot="filter-builder">
      {root.children.length === 0 ? (
        <p className="px-1 py-2 text-[13px] text-muted-foreground">{t.empty}</p>
      ) : (
        <GroupRows group={root} depth={1} ctx={ctx} />
      )}
      <div className="flex flex-wrap items-center gap-1 pt-1">
        <button type="button" className={cn(GHOST, FOCUS)} onClick={() => ctx.add(root.id, createCondition(fields[0] as FilterField<unknown>))}>
          <Icon.plus />
          {t.addCondition}
        </button>
        {maxDepth > 1 && (
          <button type="button" className={cn(GHOST, FOCUS)} onClick={() => ctx.add(root.id, createGroup(root.combinator === "and" ? "or" : "and", [createCondition(fields[0] as FilterField<unknown>)]))}>
            <Icon.layers />
            {t.addGroup}
          </button>
        )}
        {resultCount !== undefined && <span className="ml-auto px-1 text-[12px] text-muted-foreground tabular-nums">{t.results(resultCount)}</span>}
      </div>
    </div>
  );
}

type Ctx<Row> = {
  fields: FilterField<Row>[];
  byId: Map<string, FilterField<Row>>;
  locale: FilterLocale;
  maxDepth: number;
  replace: (id: string, node: FilterNode | null) => void;
  add: (groupId: string, node: FilterNode) => void;
  setCombinator: (groupId: string, c: Combinator) => void;
};

function GroupRows<Row>({ group, depth, ctx }: { group: FilterGroup; depth: number; ctx: Ctx<Row> }) {
  const t = T[ctx.locale];
  return (
    <ul className="grid gap-1.5">
      {group.children.map((node, i) => (
        <li key={node.id} className="flex min-w-0 flex-wrap items-start gap-1.5 sm:flex-nowrap">
          <div className="flex h-8 w-[68px] shrink-0 items-center text-[13px] text-muted-foreground">
            {i === 0 ? (
              <span className="px-2">{t.where}</span>
            ) : i === 1 ? (
              <MiniSelect
                label={t.combinator}
                value={group.combinator}
                onChange={(v) => ctx.setCombinator(group.id, v as Combinator)}
                options={[
                  { value: "and", label: t.and },
                  { value: "or", label: t.or },
                ]}
                className="w-full"
              />
            ) : (
              <span className="px-2">{group.combinator === "and" ? t.and : t.or}</span>
            )}
          </div>
          {node.kind === "condition" ? (
            <ConditionRow condition={node} ctx={ctx} />
          ) : (
            <div className="grid min-w-0 flex-1 gap-1.5 rounded-lg bg-surface-2 p-2" role="group" aria-label={t.group}>
              <GroupRows group={node} depth={depth + 1} ctx={ctx} />
              <div className="flex items-center gap-1">
                <button type="button" className={cn(GHOST, FOCUS, "h-7 text-[12px] hover:bg-surface-3")} onClick={() => ctx.add(node.id, createCondition(ctx.fields[0] as FilterField<unknown>))}>
                  <Icon.plus className="size-3.5" />
                  {t.addCondition}
                </button>
                <button type="button" className={cn(GHOST, FOCUS, "ml-auto h-7 text-[12px] hover:bg-surface-3")} onClick={() => ctx.replace(node.id, null)}>
                  <Icon.trash className="size-3.5" />
                  {t.removeGroup}
                </button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ConditionRow<Row>({ condition, ctx }: { condition: FilterCondition; ctx: Ctx<Row> }) {
  const t = T[ctx.locale];
  const field = ctx.byId.get(condition.field) ?? ctx.fields[0];
  const set = (patch: Partial<FilterCondition>) => ctx.replace(condition.id, { ...condition, ...patch });
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:flex-nowrap">
      <MiniSelect
        label={t.field}
        value={field.id}
        onChange={(id) => {
          const f = ctx.byId.get(id)!;
          ctx.replace(condition.id, { ...createCondition(f as FilterField<unknown>), id: condition.id });
        }}
        options={ctx.fields.map((f) => ({ value: f.id, label: f.label, icon: <FieldTypeIcon type={f.type} /> }))}
        className="w-[148px] max-sm:flex-1"
      />
      <MiniSelect
        label={t.operator}
        value={condition.op}
        onChange={(op) => set({ op: op as Operator, value: valueForOperator(condition, op as Operator) })}
        options={OPERATORS[field.type].map((op) => ({ value: op, label: operatorLabel(op, ctx.locale, 2) }))}
        className="w-[136px] max-sm:flex-1"
      />
      <div className="flex min-w-0 flex-1 items-center gap-1.5 max-sm:basis-full">
        {!isUnary(condition.op) && <ValueEditor condition={condition} field={field} locale={ctx.locale} onChange={set} />}
      </div>
      <button type="button" aria-label={t.remove} onClick={() => ctx.replace(condition.id, null)} className={cn(GHOST, FOCUS, "w-8 justify-center px-0")}>
        <Icon.close />
      </button>
    </div>
  );
}

function ValueEditor<Row>({ condition, field, locale, onChange }: { condition: FilterCondition; field: FilterField<Row>; locale: FilterLocale; onChange: (patch: Partial<FilterCondition>) => void }) {
  const t = T[locale];
  const [open, setOpen] = React.useState(false);
  const v = condition.value;

  if (field.type === "select" || field.type === "multi") {
    const list = Array.isArray(v) ? (v as string[]) : [];
    return (
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger className={cn(FIELD, "flex cursor-pointer items-center gap-1.5 text-left", list.length === 0 && "text-muted-foreground")} aria-label={`${t.value} ${field.label} : ${list.length ? describeValue(condition, field as FilterField<unknown>, locale) : t.choose}`}>
          {list.slice(0, 3).map((x) => (
            <Dot key={x} color={field.options?.find((o) => o.value === x)?.color} />
          ))}
          <span className="min-w-0 flex-1 truncate">{list.length ? describeValue(condition, field as FilterField<unknown>, locale) : t.choose}</span>
          <Icon.chevronDown className="size-3.5 text-muted-foreground" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <Popover.Popup className={cn(POPUP, "w-[min(260px,calc(100vw-1.5rem))] overflow-hidden")}>
              <ValuePicker field={field} condition={condition} locale={locale} onPick={(patch) => onChange(patch)} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  const inputType = field.type === "date" ? "date" : "text";
  const mode = field.type === "number" ? "decimal" : undefined;
  if (condition.op === "between") {
    const [a, b] = Array.isArray(v) ? v : ["", ""];
    return (
      <>
        <input aria-label={`${field.label} ${t.from}`} type={inputType} inputMode={mode} value={String(a ?? "")} onChange={(e) => onChange({ value: [e.currentTarget.value, b] })} className={cn(FIELD, "[color-scheme:inherit]")} />
        <span className="text-[12px] text-muted-foreground">{t.to}</span>
        <input aria-label={`${field.label} ${t.to}`} type={inputType} inputMode={mode} value={String(b ?? "")} onChange={(e) => onChange({ value: [a, e.currentTarget.value] })} className={cn(FIELD, "[color-scheme:inherit]")} />
      </>
    );
  }
  return (
    <input
      aria-label={`${t.value} : ${field.label}`}
      type={inputType}
      inputMode={mode}
      value={v === undefined || v === null ? "" : String(v)}
      onChange={(e) => onChange({ value: e.currentTarget.value })}
      placeholder={t.value}
      className={cn(FIELD, "[color-scheme:inherit]")}
    />
  );
}
