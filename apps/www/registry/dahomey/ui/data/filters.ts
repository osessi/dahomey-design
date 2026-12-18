/*
 * Filter model shared by the filter bar, the filter builder and the data table.
 *
 * A filter is a tree: a group joins conditions (and sub-groups) with AND or OR, and a
 * condition reads one field with one operator. Which operators a field offers depends on its
 * type. Everything here is pure, so the same filter can run on the client, on the server or
 * be serialised into a URL.
 */

export type FieldType = "text" | "number" | "date" | "select" | "multi" | "boolean";

export type FieldOption = {
  value: string;
  label: string;
  /** A CSS colour for the option's dot (a token such as `var(--brand-2)` works). */
  color?: string;
};

export type FilterField<Row = unknown> = {
  id: string;
  label: string;
  type: FieldType;
  /** Choices for `select` and `multi` fields. */
  options?: FieldOption[];
  /** Reads the value from a row. Default: `row[id]`. */
  accessor?: (row: Row) => unknown;
};

export type Operator =
  | "contains"
  | "not_contains"
  | "is"
  | "is_not"
  | "starts_with"
  | "eq"
  | "neq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "between"
  | "before"
  | "after"
  | "on"
  | "any_of"
  | "none_of"
  | "all_of"
  | "is_true"
  | "is_false"
  | "empty"
  | "not_empty";

export type FilterCondition = {
  kind: "condition";
  id: string;
  field: string;
  op: Operator;
  /** string for text, number for number, ISO date `YYYY-MM-DD` for date, string[] for select and multi, [a, b] for between. */
  value?: unknown;
};

export type Combinator = "and" | "or";

export type FilterGroup = {
  kind: "group";
  id: string;
  combinator: Combinator;
  children: FilterNode[];
};

export type FilterNode = FilterCondition | FilterGroup;

/** Operators offered for each field type, the first one being the default. */
export const OPERATORS: Record<FieldType, Operator[]> = {
  text: ["contains", "not_contains", "is", "is_not", "starts_with", "empty", "not_empty"],
  number: ["eq", "neq", "gt", "gte", "lt", "lte", "between", "empty", "not_empty"],
  date: ["on", "before", "after", "between", "empty", "not_empty"],
  select: ["any_of", "none_of", "empty", "not_empty"],
  multi: ["any_of", "all_of", "none_of", "empty", "not_empty"],
  boolean: ["is_true", "is_false"],
};

export type FilterLocale = "fr" | "en";

const LABELS: Record<FilterLocale, Record<Operator, string>> = {
  fr: {
    contains: "contient",
    not_contains: "ne contient pas",
    is: "est",
    is_not: "n'est pas",
    starts_with: "commence par",
    eq: "=",
    neq: "≠",
    gt: ">",
    gte: "≥",
    lt: "<",
    lte: "≤",
    between: "entre",
    before: "avant le",
    after: "après le",
    on: "le",
    any_of: "est",
    none_of: "n'est pas",
    all_of: "contient tous",
    is_true: "est coché",
    is_false: "n'est pas coché",
    empty: "est vide",
    not_empty: "n'est pas vide",
  },
  en: {
    contains: "contains",
    not_contains: "does not contain",
    is: "is",
    is_not: "is not",
    starts_with: "starts with",
    eq: "=",
    neq: "≠",
    gt: ">",
    gte: "≥",
    lt: "<",
    lte: "≤",
    between: "between",
    before: "before",
    after: "after",
    on: "on",
    any_of: "is",
    none_of: "is not",
    all_of: "has all of",
    is_true: "is checked",
    is_false: "is not checked",
    empty: "is empty",
    not_empty: "is not empty",
  },
};

/** The operator's label; `any_of` with several values reads « est l'un de ». */
export function operatorLabel(op: Operator, locale: FilterLocale = "fr", count = 1): string {
  if (count > 1 && op === "any_of") return locale === "fr" ? "est l'un de" : "is any of";
  if (count > 1 && op === "none_of") return locale === "fr" ? "n'est aucun de" : "is none of";
  return LABELS[locale][op];
}

/** Operators that need no value. */
export function isUnary(op: Operator): boolean {
  return op === "empty" || op === "not_empty" || op === "is_true" || op === "is_false";
}

export function defaultOperator(type: FieldType): Operator {
  return OPERATORS[type][0];
}

/* ------------------------------------------------------------------ text */

/** Lower case, accents removed, spaces collapsed: « Éloïse  » and « eloise » match. */
export function normalizeText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** A Date, an ISO string or a timestamp, as a `YYYY-MM-DD` day key in local time; null if not a date. */
export function dayKeyOf(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = value instanceof Date ? value : new Date(value as string | number);
  if (Number.isNaN(date.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value.replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (value === null || value === undefined || value === "") return [];
  return [String(value)];
}

/* ------------------------------------------------------------- matching */

export function readField<Row>(row: Row, field: FilterField<Row>): unknown {
  return field.accessor ? field.accessor(row) : (row as Record<string, unknown>)[field.id];
}

/**
 * Whether a condition is complete enough to filter. An incomplete condition (no value yet)
 * is ignored rather than matching nothing, so adding a filter never blanks the table.
 */
export function isActive(condition: FilterCondition): boolean {
  if (isUnary(condition.op)) return true;
  const v = condition.value;
  if (condition.op === "between") return Array.isArray(v) && v.length === 2 && v.some((x) => !isEmptyValue(x));
  return !isEmptyValue(v);
}

export function matchCondition<Row>(row: Row, condition: FilterCondition, field: FilterField<Row>): boolean {
  if (!isActive(condition)) return true;
  const raw = readField(row, field);
  const { op, value } = condition;

  if (op === "empty") return isEmptyValue(raw);
  if (op === "not_empty") return !isEmptyValue(raw);
  if (op === "is_true") return raw === true;
  if (op === "is_false") return raw !== true;

  switch (field.type) {
    case "text": {
      const hay = normalizeText(raw);
      const needle = normalizeText(value);
      if (op === "contains") return hay.includes(needle);
      if (op === "not_contains") return !hay.includes(needle);
      if (op === "is") return hay === needle;
      if (op === "is_not") return hay !== needle;
      if (op === "starts_with") return hay.startsWith(needle);
      return true;
    }
    case "number": {
      const n = toNumber(raw);
      if (op === "between") {
        const [lo, hi] = (value as unknown[]).map(toNumber);
        if (n === null) return false;
        return (lo === null || n >= lo) && (hi === null || n <= hi);
      }
      const target = toNumber(value);
      if (target === null) return true;
      if (op === "neq") return n !== target;
      if (n === null) return false;
      if (op === "eq") return n === target;
      if (op === "gt") return n > target;
      if (op === "gte") return n >= target;
      if (op === "lt") return n < target;
      if (op === "lte") return n <= target;
      return true;
    }
    case "date": {
      const day = dayKeyOf(raw);
      if (op === "between") {
        const [from, to] = (value as unknown[]).map(dayKeyOf);
        if (day === null) return false;
        return (from === null || day >= from) && (to === null || day <= to);
      }
      const target = dayKeyOf(value);
      if (target === null) return true;
      if (day === null) return false;
      if (op === "on") return day === target;
      if (op === "before") return day < target;
      if (op === "after") return day > target;
      return true;
    }
    case "select":
    case "multi": {
      const have = asList(raw);
      const want = asList(value);
      if (op === "any_of") return want.some((w) => have.includes(w));
      if (op === "none_of") return !want.some((w) => have.includes(w));
      if (op === "all_of") return want.every((w) => have.includes(w));
      return true;
    }
    case "boolean":
      return true;
  }
}

/** Whether a row passes a node: a condition, or a group whose children are joined by AND or OR. */
export function matchNode<Row>(row: Row, node: FilterNode, fields: Map<string, FilterField<Row>>): boolean {
  if (node.kind === "condition") {
    const field = fields.get(node.field);
    return field ? matchCondition(row, node, field) : true;
  }
  const live = node.children.filter((child) => child.kind === "group" || isActive(child));
  if (live.length === 0) return true;
  return node.combinator === "and"
    ? live.every((child) => matchNode(row, child, fields))
    : live.some((child) => matchNode(row, child, fields));
}

/**
 * Filters rows with a group or a flat list of conditions (joined by AND, as the filter bar
 * builds them). Rows keep their order.
 */
export function applyFilters<Row>(rows: readonly Row[], filter: FilterNode | FilterCondition[] | null | undefined, fields: FilterField<Row>[]): Row[] {
  if (!filter) return rows.slice();
  const node: FilterNode = Array.isArray(filter) ? { kind: "group", id: "root", combinator: "and", children: filter } : filter;
  const byId = new Map(fields.map((f) => [f.id, f]));
  return rows.filter((row) => matchNode(row, node, byId));
}

/** Number of conditions that actually filter, at any depth. */
export function countActive(node: FilterNode | FilterCondition[]): number {
  if (Array.isArray(node)) return node.filter(isActive).length;
  if (node.kind === "condition") return isActive(node) ? 1 : 0;
  return node.children.reduce((sum, child) => sum + countActive(child), 0);
}

/* ------------------------------------------------------------ building */

let seq = 0;
/** A short id, unique within the page. */
export function filterId(prefix = "f"): string {
  seq += 1;
  return `${prefix}${seq.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function createCondition(field: FilterField<never> | FilterField<unknown>, value?: unknown): FilterCondition {
  return { kind: "condition", id: filterId("c"), field: field.id, op: defaultOperator(field.type), value };
}

export function createGroup(combinator: Combinator = "and", children: FilterNode[] = []): FilterGroup {
  return { kind: "group", id: filterId("g"), combinator, children };
}

/**
 * The value a condition keeps when its operator changes: kept when it still makes sense,
 * cleared otherwise (a single date does not become a range).
 */
export function valueForOperator(previous: FilterCondition, op: Operator): unknown {
  if (isUnary(op)) return undefined;
  const wasRange = previous.op === "between";
  const isRange = op === "between";
  if (wasRange !== isRange) return isRange ? [previous.value ?? "", ""] : undefined;
  return previous.value;
}

/** Replaces the node with `id` anywhere in the tree (or removes it when `next` is null). */
export function updateNode(root: FilterGroup, id: string, next: FilterNode | null): FilterGroup {
  const children: FilterNode[] = [];
  for (const child of root.children) {
    if (child.id === id) {
      if (next) children.push(next);
    } else if (child.kind === "group") {
      const updated = updateNode(child, id, next);
      // A sub-group left empty disappears with its last condition.
      if (updated.children.length > 0) children.push(updated);
    } else children.push(child);
  }
  return { ...root, children };
}

/** Adds a node to the group with `groupId` (the root by default). */
export function addToGroup(root: FilterGroup, node: FilterNode, groupId = root.id): FilterGroup {
  if (root.id === groupId) return { ...root, children: [...root.children, node] };
  return {
    ...root,
    children: root.children.map((child) => (child.kind === "group" ? addToGroup(child, node, groupId) : child)),
  };
}

/* ------------------------------------------------------------ describing */

function formatDay(value: unknown, locale: FilterLocale): string {
  const key = dayKeyOf(value);
  if (!key) return "…";
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** The value of a condition as a short phrase for a chip: « Actif, Pause » or « 3 valeurs ». */
export function describeValue(condition: FilterCondition, field: FilterField<never> | FilterField<unknown>, locale: FilterLocale = "fr"): string {
  if (isUnary(condition.op)) return "";
  const v = condition.value;
  if (field.type === "select" || field.type === "multi") {
    const list = asList(v);
    if (list.length === 0) return "…";
    if (list.length > 2) return locale === "fr" ? `${list.length} valeurs` : `${list.length} values`;
    return list.map((x) => field.options?.find((o) => o.value === x)?.label ?? x).join(", ");
  }
  if (field.type === "date") {
    if (condition.op === "between" && Array.isArray(v)) return `${formatDay(v[0], locale)} – ${formatDay(v[1], locale)}`;
    return formatDay(v, locale);
  }
  if (condition.op === "between" && Array.isArray(v)) return `${v[0] === "" || v[0] == null ? "…" : v[0]} – ${v[1] === "" || v[1] == null ? "…" : v[1]}`;
  return v === undefined || v === "" ? "…" : String(v);
}
