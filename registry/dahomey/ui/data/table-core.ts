/*
 * Sorting and column bookkeeping for the data table, as pure functions.
 *
 * The comparator is the one a person expects from a spreadsheet: numbers by value, dates by
 * time, text in the reading order of the language (« Éloïse » sits with the E, « 10 » after
 * « 9 »), and empty cells always last, whichever way the column is sorted.
 */

export type SortDirection = "asc" | "desc";
export type SortRule = { id: string; desc: boolean };

const collators = new Map<string, Intl.Collator>();
function collator(locale: string) {
  let c = collators.get(locale);
  if (!c) {
    c = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
    collators.set(locale, c);
  }
  return c;
}

export function isBlank(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === "string" && value.trim() === "") || (Array.isArray(value) && value.length === 0) || (typeof value === "number" && Number.isNaN(value));
}

function rankOf(value: unknown): number | string | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

/**
 * Compares two cell values in ascending order. Blank values are not ordered here: use
 * `compareRows`, which keeps them last in both directions.
 */
export function compareValues(a: unknown, b: unknown, locale = "fr"): number {
  const ra = rankOf(a);
  const rb = rankOf(b);
  if (typeof ra === "number" && typeof rb === "number") return ra - rb;
  if (ra === null || rb === null) return ra === rb ? 0 : ra === null ? 1 : -1;
  return collator(locale).compare(String(ra), String(rb));
}

/**
 * Sorts rows by several rules, the first one winning. The sort is stable, and blank values
 * go last whatever the direction, the way Linear and Attio list them.
 */
export function sortRows<Row>(rows: readonly Row[], rules: SortRule[], read: (row: Row, id: string) => unknown, locale = "fr"): Row[] {
  if (rules.length === 0) return rows.slice();
  return rows
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      for (const rule of rules) {
        const c = compareRows(read(x.row, rule.id), read(y.row, rule.id), rule.desc, locale);
        if (c !== 0) return c;
      }
      return x.index - y.index;
    })
    .map((e) => e.row);
}

/** One rule's comparison, blanks last in both directions. */
export function compareRows(a: unknown, b: unknown, desc: boolean, locale = "fr"): number {
  const ba = isBlank(a);
  const bb = isBlank(b);
  if (ba || bb) return ba === bb ? 0 : ba ? 1 : -1;
  const c = compareValues(a, b, locale);
  return desc ? -c : c;
}

/** The next state of a column's sort on click: ascending, descending, then none. */
export function nextSort(rules: SortRule[], id: string, additive = false): SortRule[] {
  const current = rules.find((r) => r.id === id);
  const others = additive ? rules.filter((r) => r.id !== id) : [];
  if (!current) return [...others, { id, desc: false }];
  if (!current.desc) return additive ? rules.map((r) => (r.id === id ? { id, desc: true } : r)) : [{ id, desc: true }];
  return others;
}

/**
 * Moves a column in the order, by `delta` places or to the place of another column. Columns
 * in `pinned` keep their place.
 */
export function moveColumn(order: string[], id: string, to: number | { before: string }, pinned: string[] = []): string[] {
  const from = order.indexOf(id);
  if (from < 0 || pinned.includes(id)) return order;
  const rest = order.filter((c) => c !== id);
  let target: number;
  if (typeof to === "number") target = Math.max(0, Math.min(rest.length, from + to));
  else {
    const i = rest.indexOf(to.before);
    target = i < 0 ? rest.length : i;
  }
  // Never move in front of a pinned column.
  const firstFree = rest.findIndex((c) => !pinned.includes(c));
  if (firstFree > 0) target = Math.max(target, firstFree);
  rest.splice(target, 0, id);
  return rest;
}

/** Width within bounds, rounded to the pixel. */
export function clampWidth(width: number, min = 64, max = 640): number {
  return Math.round(Math.max(min, Math.min(max, width)));
}
