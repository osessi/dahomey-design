/*
 * CSV import, without the screen: parse a file, propose which column feeds which field,
 * keep the mapping consistent while it is edited, then check every row before anything is
 * imported. Pure functions, so the same rules run in a worker, on a server or in a test.
 *
 * The mapping rules follow a classic column-mapping import screen: one row per
 * column of the file, a proposal is shown as a proposal, and picking a field another column
 * holds moves it instead of failing.
 */

export type CsvParseResult = {
  headers: string[];
  rows: string[][];
  delimiter: string;
};

const DELIMITERS = [",", ";", "\t", "|"] as const;

/**
 * The delimiter of a file: the candidate that splits the first lines into the same,
 * largest number of fields. French spreadsheets export with « ; ».
 */
export function detectDelimiter(text: string): string {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== "").slice(0, 10);
  let best: string = ",";
  let bestScore = -1;
  for (const d of DELIMITERS) {
    const counts = lines.map((l) => splitLine(l, d).length);
    if (counts.length === 0) continue;
    const first = counts[0];
    const consistent = counts.filter((c) => c === first).length;
    // Fields per line, weighted by how many lines agree.
    const score = first > 1 ? first * consistent : 0;
    if (score > bestScore) {
      best = d;
      bestScore = score;
    }
  }
  return best;
}

function splitLine(line: string, d: string): string[] {
  return parseRecords(line, d)[0] ?? [];
}

/** RFC 4180 records: quoted fields may hold the delimiter, line breaks and doubled quotes. */
function parseRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let field = "";
  let record: string[] = [];
  let quoted = false;
  let i = 0;
  const pushField = () => {
    record.push(field);
    field = "";
  };
  const pushRecord = () => {
    pushField();
    records.push(record);
    record = [];
  };
  while (i < text.length) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"' && field === "") {
      quoted = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      pushField();
      i += 1;
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      pushRecord();
      i += ch === "\r" && text[i + 1] === "\n" ? 2 : 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  if (field !== "" || record.length > 0) pushRecord();
  return records;
}

/**
 * Parses CSV text. The first non-empty line is the header. A byte-order mark is dropped,
 * blank lines are skipped, and short rows are padded so every row has one cell per header.
 */
export function parseCsv(input: string, options: { delimiter?: string } = {}): CsvParseResult {
  const text = input.replace(/^﻿/, "");
  const delimiter = options.delimiter ?? detectDelimiter(text);
  const records = parseRecords(text, delimiter).filter((r) => r.some((cell) => cell.trim() !== ""));
  if (records.length === 0) return { headers: [], rows: [], delimiter };
  const headers = records[0].map((h) => h.trim());
  const rows = records.slice(1).map((r) => {
    const row = r.map((cell) => cell.trim());
    while (row.length < headers.length) row.push("");
    return row.slice(0, Math.max(headers.length, row.length));
  });
  return { headers, rows, delimiter };
}

/* ---------------------------------------------------------------- mapping */

export type ImportFieldType = "text" | "email" | "number" | "date" | "phone" | "url" | "select";

export type ImportField = {
  /** Stored key, e.g. `email`. */
  id: string;
  /** What the person reads, e.g. « E-mail ». */
  label: string;
  type?: ImportFieldType;
  required?: boolean;
  /** Other headers that mean this field: « courriel », « mail ». */
  aliases?: string[];
  /** Accepted values of a `select` field (compared without case or accents). */
  options?: string[];
  /** An extra rule: return a message when the value is wrong. */
  validate?: (value: string) => string | null;
};

/** column index → field id, or null when the column is not imported. */
export type ColumnMapping = Record<number, string | null>;

export type MatchKind = "exact" | "alias" | "contains";

export type Suggestion = { field: string; match: MatchKind } | null;

export function normalizeHeader(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Proposes a field for every column: exact name first, then an alias, then a header that
 * contains the field's name. A field is proposed once, to the best column.
 */
export function suggestMapping(headers: string[], fields: ImportField[]): { mapping: ColumnMapping; suggestions: Suggestion[] } {
  const rank: Record<MatchKind, number> = { exact: 3, alias: 2, contains: 1 };
  const candidates: { index: number; field: string; match: MatchKind }[] = [];
  headers.forEach((header, index) => {
    const h = normalizeHeader(header);
    if (!h) return;
    for (const field of fields) {
      const names = [field.id, field.label].map(normalizeHeader);
      const aliases = (field.aliases ?? []).map(normalizeHeader);
      let match: MatchKind | null = null;
      if (names.includes(h)) match = "exact";
      else if (aliases.includes(h)) match = "alias";
      else if ([...names, ...aliases].some((n) => n.length >= 3 && (h.includes(n) || n.includes(h)) && h.length >= 3)) match = "contains";
      if (match) candidates.push({ index, field: field.id, match });
    }
  });
  candidates.sort((a, b) => rank[b.match] - rank[a.match] || a.index - b.index);
  const mapping: ColumnMapping = {};
  const suggestions: Suggestion[] = headers.map(() => null);
  const takenFields = new Set<string>();
  const takenColumns = new Set<number>();
  for (const c of candidates) {
    if (takenFields.has(c.field) || takenColumns.has(c.index)) continue;
    takenFields.add(c.field);
    takenColumns.add(c.index);
    mapping[c.index] = c.field;
    suggestions[c.index] = { field: c.field, match: c.match };
  }
  headers.forEach((_, i) => {
    if (!(i in mapping)) mapping[i] = null;
  });
  return { mapping, suggestions };
}

/**
 * Assigns a field to a column. A field held by another column moves: that column becomes
 * unmapped, visibly, rather than the mapping turning briefly invalid.
 */
export function assignColumn(mapping: ColumnMapping, index: number, field: string | null): ColumnMapping {
  const next: ColumnMapping = { ...mapping };
  if (field !== null) {
    for (const key of Object.keys(next)) {
      if (next[Number(key)] === field && Number(key) !== index) next[Number(key)] = null;
    }
  }
  next[index] = field;
  return next;
}

export type MappingIssues = {
  /** Required fields no column feeds. */
  missingRequired: ImportField[];
  /** Columns not imported. */
  unmapped: number[];
  mappedCount: number;
  ready: boolean;
};

export function mappingIssues(columnCount: number, fields: ImportField[], mapping: ColumnMapping): MappingIssues {
  const used = new Set<string>();
  const unmapped: number[] = [];
  const known = new Set(fields.map((f) => f.id));
  for (let i = 0; i < columnCount; i++) {
    const f = mapping[i];
    if (f && known.has(f)) used.add(f);
    else unmapped.push(i);
  }
  const missingRequired = fields.filter((f) => f.required && !used.has(f.id));
  return { missingRequired, unmapped, mappedCount: columnCount - unmapped.length, ready: missingRequired.length === 0 && used.size > 0 };
}

/* ------------------------------------------------------------- validation */

export type ImportLocale = "fr" | "en";

export type RowError = {
  /** Row number as the person sees it in a spreadsheet: the header is line 1. */
  line: number;
  /** Index into the parsed rows. */
  row: number;
  column: number;
  field: string;
  value: string;
  message: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i;
const PHONE = /^\+?[\d\s().-]{6,20}$/;

/** A date as `YYYY-MM-DD`, from ISO or French day-first input (`31/12/2026`); null when unreadable. */
export function parseDate(value: string): string | null {
  const v = value.trim();
  let y: number, m: number, d: number;
  let match = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else if ((match = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** A number from « 1 234,50 », « 1,234.50 » or « 12 € »; null when unreadable. */
export function parseNumber(value: string): number | null {
  let v = value.replace(/[\s  €$£%]/g, "");
  if (v === "") return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, "");
  else v = v.replace(",", ".");
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const MESSAGES: Record<ImportLocale, Record<string, string>> = {
  fr: { required: "Valeur requise", email: "E-mail invalide", number: "Nombre illisible", date: "Date illisible", phone: "Téléphone invalide", url: "Adresse web invalide", select: "Valeur inconnue" },
  en: { required: "Required", email: "Invalid e-mail", number: "Not a number", date: "Not a date", phone: "Invalid phone", url: "Invalid URL", select: "Unknown value" },
};

/** The message for one value of one field, or null when it is fine. Empty optional values pass. */
export function validateValue(value: string, field: ImportField, locale: ImportLocale = "fr"): string | null {
  const t = MESSAGES[locale];
  const v = value.trim();
  if (v === "") return field.required ? t.required : null;
  switch (field.type ?? "text") {
    case "email":
      if (!EMAIL.test(v)) return t.email;
      break;
    case "number":
      if (parseNumber(v) === null) return t.number;
      break;
    case "date":
      if (parseDate(v) === null) return t.date;
      break;
    case "phone":
      if (!PHONE.test(v)) return t.phone;
      break;
    case "url":
      if (!URL_RE.test(v)) return t.url;
      break;
    case "select":
      if (field.options && !field.options.some((o) => normalizeHeader(o) === normalizeHeader(v))) return t.select;
      break;
  }
  return field.validate?.(v) ?? null;
}

/** Every error of every row, in reading order. */
export function validateRows(rows: string[][], mapping: ColumnMapping, fields: ImportField[], locale: ImportLocale = "fr"): RowError[] {
  const errors: RowError[] = [];
  const byId = new Map(fields.map((f) => [f.id, f]));
  const columns = Object.entries(mapping)
    .filter(([, f]) => f && byId.has(f))
    .map(([i, f]) => [Number(i), byId.get(f as string)!] as const)
    .sort((a, b) => a[0] - b[0]);
  // A required field with no column is a mapping problem, reported by mappingIssues, not per row.
  rows.forEach((row, r) => {
    for (const [column, field] of columns) {
      const value = row[column] ?? "";
      const message = validateValue(value, field, locale);
      if (message) errors.push({ line: r + 2, row: r, column, field: field.id, value, message });
    }
  });
  return errors;
}

/**
 * The records to import: one object per valid row, keyed by field id, with numbers and dates
 * converted. Rows with an error are left out when `skipInvalid` is true.
 */
export function buildRecords(
  rows: string[][],
  mapping: ColumnMapping,
  fields: ImportField[],
  options: { skipInvalid?: boolean; errors?: RowError[] } = {},
): Record<string, string | number | null>[] {
  const byId = new Map(fields.map((f) => [f.id, f]));
  const bad = new Set((options.errors ?? (options.skipInvalid ? validateRows(rows, mapping, fields) : [])).map((e) => e.row));
  const out: Record<string, string | number | null>[] = [];
  rows.forEach((row, r) => {
    if (options.skipInvalid && bad.has(r)) return;
    const record: Record<string, string | number | null> = {};
    for (const [i, id] of Object.entries(mapping)) {
      if (!id || !byId.has(id)) continue;
      const field = byId.get(id)!;
      const raw = (row[Number(i)] ?? "").trim();
      if (raw === "") record[id] = null;
      else if (field.type === "number") record[id] = parseNumber(raw);
      else if (field.type === "date") record[id] = parseDate(raw);
      else record[id] = raw;
    }
    out.push(record);
  });
  return out;
}

/** A value from a stranger's file, bounded so one cell cannot decide a row's height. */
export function clampCell(value: string, max = 48): string {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1)}…`;
}
