/*
 * The pure core of the Dahomey work family (kanban, issues, invoices, transactions, payment
 * cards, money): moving cards, grouping issues, money in integer minor units, invoice totals,
 * CSV and PDF-safe text, card numbers. No React, no DOM: usable on the server and in tests.
 *
 * Money is never a float here. An amount is an integer count of the currency's minor unit
 * (cents for EUR, francs for XOF); products and shares go through BigInt and round half away
 * from zero once, at the end.
 */

export type WorkLocale = "fr" | "en";

/* BigInt constants (no literals: the code also compiles for targets below ES2020). */
const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);
const B10 = BigInt(10);

const intlLocale = (locale: WorkLocale) => (locale === "fr" ? "fr-FR" : "en-US");

/* ───────────────────────── Integer arithmetic ───────────────────────── */

/** a × b ÷ c on integers, rounded half away from zero, exact for any size. */
export function mulDiv(a: number, b: number, c: number): number {
  if (c === 0) throw new RangeError("mulDiv: division by zero");
  const n = BigInt(Math.trunc(a)) * BigInt(Math.trunc(b));
  const d = BigInt(Math.trunc(c));
  const negative = n < B0 !== d < B0 && n !== B0;
  const an = n < B0 ? -n : n;
  const ad = d < B0 ? -d : d;
  const q = (an * B2 + ad) / (ad * B2);
  return Number(negative ? -q : q);
}

/** A decimal number (1.5, 5.5) as an integer of 10^-places (1500, 550): the input is normalised once. */
export function toScaled(value: number, places: number): number {
  if (!Number.isFinite(value)) return 0;
  // Through the shortest decimal string, so 1.005 is read as written, not as 1.00499….
  const [int, frac = ""] = Math.abs(value).toFixed(Math.min(places + 2, 20)).split(".");
  const digits = BigInt(int + frac.slice(0, places).padEnd(places, "0"));
  const next = Number(frac[places] ?? "0");
  const scaled = Number(digits + (next >= 5 ? B1 : B0));
  return value < 0 ? -scaled : scaled;
}

/* ───────────────────────── Money ───────────────────────── */

/** Minor-unit digits of a currency (EUR 2, XOF 0, JPY 0, KWD 3). */
export function currencyExponent(currency: string): number {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** An integer of minor units as an exact decimal string (12345, 2 → "123.45"). */
export function minorToDecimal(minor: number, exponent: number): string {
  const negative = minor < 0;
  const digits = String(Math.abs(Math.trunc(minor))).padStart(exponent + 1, "0");
  const int = exponent ? digits.slice(0, -exponent) : digits;
  const frac = exponent ? digits.slice(-exponent) : "";
  return `${negative ? "-" : ""}${int}${frac ? `.${frac}` : ""}`;
}

/** The major-unit number, for display only (an animated counter needs a number). */
export const toMajor = (minor: number, exponent: number) => Number(minorToDecimal(minor, exponent));

/** A minor amount moved to another exponent (EUR cents to XOF francs keeps 15,00 € → 15 F). */
export function rescale(minor: number, from: number, to: number): number {
  if (from === to) return minor;
  return to > from ? minor * 10 ** (to - from) : mulDiv(minor, 1, 10 ** (from - to));
}

export type MoneyFormat = {
  locale?: WorkLocale;
  /** "auto": minus only; "always": + and −; "never": no sign. */
  sign?: "auto" | "always" | "never";
  /** Show the currency (default) or the bare number. */
  currencyDisplay?: "symbol" | "code" | "none";
  compact?: boolean;
};

/** An amount for people: 1 234,56 €, $1,234.56, 15 000 F CFA. Formatted from the exact decimal. */
export function formatMoney(minor: number, currency: string, { locale = "fr", sign = "auto", currencyDisplay = "symbol", compact = false }: MoneyFormat = {}): string {
  const exponent = currencyExponent(currency);
  const options: Intl.NumberFormatOptions = {
    ...(currencyDisplay === "none" ? { minimumFractionDigits: exponent, maximumFractionDigits: exponent } : { style: "currency", currency, currencyDisplay }),
    signDisplay: sign === "always" ? "exceptZero" : sign === "never" ? "never" : "auto",
    ...(compact ? { notation: "compact", maximumFractionDigits: 1, minimumFractionDigits: 0 } : {}),
  };
  const format = new Intl.NumberFormat(intlLocale(locale), options);
  // A decimal string keeps every cent exact (Intl.NumberFormat v3); a number is the fallback.
  const decimal = minorToDecimal(minor, exponent);
  return (format.format as (v: unknown) => string)(decimal).replace(/-/, "−");
}

/** Where a locale writes the currency symbol, and the symbol itself (€ after in French, $ before in English). */
export function currencyAffix(currency: string, locale: WorkLocale = "fr"): { symbol: string; position: "prefix" | "suffix" } {
  const parts = new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency }).formatToParts(1);
  const at = parts.findIndex((p) => p.type === "currency");
  const firstNumber = parts.findIndex((p) => p.type === "integer");
  return { symbol: parts[at]?.value ?? currency, position: at < firstNumber ? "prefix" : "suffix" };
}

/**
 * What a typed amount means, in minor units; null when it is not an amount. Reads « 1 234,56 »,
 * « 1,234.56 », « 1234.5 », « -12 », « 12,30 € ». With both separators, the last one is the
 * decimal mark; a lone separator followed by exactly three digits is a thousands separator
 * when the currency has fewer decimals. Extra decimals round half away from zero.
 */
export function parseAmount(text: string, exponent: number): number | null {
  const raw = text.replace(/[\s\u00a0\u202f']/g, "").replace(/[−–]/g, "-");
  const negative = /^-|^\(.*\)$|-$/.test(raw.replace(/[^\d.,()-]/g, ""));
  const body = raw.replace(/[^\d.,]/g, "");
  if (!/\d/.test(body)) return null;
  const lastDot = body.lastIndexOf(".");
  const lastComma = body.lastIndexOf(",");
  let decimalAt = -1;
  if (lastDot >= 0 && lastComma >= 0) decimalAt = Math.max(lastDot, lastComma);
  else {
    const at = Math.max(lastDot, lastComma);
    if (at >= 0) {
      const mark = body[at];
      const count = body.split(mark).length - 1;
      const after = body.length - at - 1;
      const thousands = count > 1 || (after === 3 && exponent < 3 && !/^0*$/.test(body.slice(0, at)));
      if (!thousands) decimalAt = at;
    }
  }
  const int = (decimalAt >= 0 ? body.slice(0, decimalAt) : body).replace(/[.,]/g, "") || "0";
  const frac = decimalAt >= 0 ? body.slice(decimalAt + 1).replace(/[.,]/g, "") : "";
  if (int.length > 15) return null;
  let minor = BigInt(int) * B10 ** BigInt(exponent) + BigInt((frac.slice(0, exponent) || "0").padEnd(exponent, "0"));
  if (Number(frac[exponent] ?? "0") >= 5) minor += B1;
  if (minor > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  const value = Number(minor);
  return negative && value !== 0 ? -value : value;
}

/** A minor amount as a field shows it while typing: « 1234,56 » in French, « 1234.56 » in English, no grouping. */
export function amountToInput(minor: number | null, exponent: number, locale: WorkLocale = "fr"): string {
  if (minor === null) return "";
  const decimal = minorToDecimal(minor, exponent);
  return locale === "fr" ? decimal.replace(".", ",") : decimal;
}

/** The sum of minor amounts. */
export const sumMinor = (values: readonly number[]) => values.reduce((s, v) => s + v, 0);

/**
 * Splits a minor amount in proportion to weights, without losing a cent: the shares are
 * rounded down and the remainder goes to the largest remainders (the « largest remainder » method).
 */
export function allocate(total: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((s, w) => s + Math.max(0, w), 0);
  if (sum === 0 || total === 0) return weights.map(() => 0);
  const sign = total < 0 ? -1 : 1;
  const abs = BigInt(Math.abs(total));
  const big = BigInt(sum);
  const raw = weights.map((w) => abs * BigInt(Math.max(0, w)));
  const shares = raw.map((r) => r / big);
  let left = abs - shares.reduce((s, v) => s + v, B0);
  const order = raw.map((r, i) => ({ i, rest: r % big })).sort((a, b) => (b.rest > a.rest ? 1 : b.rest < a.rest ? -1 : a.i - b.i));
  for (const { i } of order) {
    if (left <= B0) break;
    shares[i] += B1;
    left -= B1;
  }
  return shares.map((s) => sign * Number(s));
}

/* ───────────────────────── Invoices ───────────────────────── */

export type InvoiceParty = { name: string; details: string };
export type InvoiceLine = {
  id: string;
  description: string;
  /** Up to three decimals (1.5 hours). */
  quantity: number;
  /** Price of one unit, in minor units, before tax. */
  unitPrice: number;
  /** Tax rate in percent (20, 5.5, 0). Ignored when the invoice uses one rate for all lines. */
  vatRate: number;
};
export type InvoiceDiscount = { kind: "percent" | "amount"; value: number };
export type Invoice = {
  number: string;
  /** YYYY-MM-DD. */
  issueDate: string;
  dueDate: string;
  currency: string;
  from: InvoiceParty;
  to: InvoiceParty;
  lines: InvoiceLine[];
  /** "line": each line has its rate; "global": one rate for the invoice; "none": no tax shown. */
  vatMode: "line" | "global" | "none";
  globalVatRate?: number;
  discount?: InvoiceDiscount | null;
  notes?: string;
  terms?: string;
  /** Payment details printed at the foot (IBAN, mobile money number). */
  payment?: string;
};

export type InvoiceTotals = {
  subtotal: number;
  discount: number;
  net: number;
  vat: { rate: number; base: number; amount: number }[];
  vatTotal: number;
  total: number;
};

/** A line's amount before tax: quantity × unit price, rounded once. */
export const lineTotal = (line: Pick<InvoiceLine, "quantity" | "unitPrice">) => mulDiv(toScaled(line.quantity, 3), Math.trunc(line.unitPrice), 1000);

/** The rate a line is taxed at under the invoice's mode, in percent. */
export function lineRate(invoice: Pick<Invoice, "vatMode" | "globalVatRate">, line: Pick<InvoiceLine, "vatRate">): number {
  if (invoice.vatMode === "none") return 0;
  return invoice.vatMode === "global" ? (invoice.globalVatRate ?? 0) : line.vatRate;
}

/**
 * The invoice's totals. The discount comes off before tax and is shared between the tax rates
 * in proportion to their bases, so each rate is charged on what is really billed. Tax is
 * computed per rate on the sum of its lines, as invoices print it.
 */
export function invoiceTotals(invoice: Pick<Invoice, "lines" | "vatMode" | "globalVatRate" | "discount">): InvoiceTotals {
  const amounts = invoice.lines.map(lineTotal);
  const subtotal = sumMinor(amounts);
  const d = invoice.discount;
  const discount =
    !d || !(d.value > 0) || subtotal <= 0 ? 0 : Math.min(subtotal, d.kind === "percent" ? mulDiv(subtotal, toScaled(Math.min(d.value, 100), 2), 10000) : Math.trunc(d.value));

  const byRate = new Map<number, number>();
  invoice.lines.forEach((line, i) => {
    const rate = toScaled(lineRate(invoice, line), 2);
    byRate.set(rate, (byRate.get(rate) ?? 0) + amounts[i]);
  });
  const rates = [...byRate.keys()].sort((a, b) => b - a);
  const shares = allocate(discount, rates.map((r) => byRate.get(r)!));
  const vat = rates.map((r, i) => {
    const base = byRate.get(r)! - shares[i];
    return { rate: r / 100, base, amount: mulDiv(base, r, 10000) };
  });
  const net = subtotal - discount;
  const vatTotal = invoice.vatMode === "none" ? 0 : sumMinor(vat.map((v) => v.amount));
  return { subtotal, discount, net, vat: invoice.vatMode === "none" ? [] : vat.filter((v) => v.base !== 0 || v.amount !== 0), vatTotal, total: net + vatTotal };
}

/** A copy of the invoice in another currency: every price moves to the new minor unit. */
export function changeInvoiceCurrency<T extends Pick<Invoice, "currency" | "lines" | "discount">>(invoice: T, currency: string): T {
  const from = currencyExponent(invoice.currency);
  const to = currencyExponent(currency);
  return {
    ...invoice,
    currency,
    lines: invoice.lines.map((l) => ({ ...l, unitPrice: rescale(l.unitPrice, from, to) })),
    discount: invoice.discount?.kind === "amount" ? { ...invoice.discount, value: rescale(invoice.discount.value, from, to) } : invoice.discount,
  };
}

/** The next number in a series: « F-2026-0007 » → « F-2026-0008 », « 99 » → « 100 ». */
export function nextInvoiceNumber(previous: string): string {
  const m = /^(.*?)(\d+)(\D*)$/.exec(previous);
  if (!m) return `${previous}-1`;
  const next = String(BigInt(m[2]) + B1).padStart(m[2].length, "0");
  return `${m[1]}${next}${m[3]}`;
}

/** A YYYY-MM-DD date moved by some days, read in UTC so no time zone shifts it. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Days from one YYYY-MM-DD date to another. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** A YYYY-MM-DD date for people: « 14 déc. 2026 », « Dec 14, 2026 ». */
export function formatDay(date: string, locale: WorkLocale = "fr", style: "short" | "long" = "short"): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: style === "long" ? "long" : "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/** A tax rate for people: « 5,5 % », « 20% ». */
export function formatRate(rate: number, locale: WorkLocale = "fr"): string {
  return new Intl.NumberFormat(intlLocale(locale), { style: "percent", maximumFractionDigits: 2 }).format(toScaled(rate, 2) / 10000);
}

/** A quantity for people, up to three decimals. */
export function formatQuantity(quantity: number, locale: WorkLocale = "fr"): string {
  return new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 3 }).format(toScaled(quantity, 3) / 1000);
}

/** What a typed quantity means (« 1,5 », « 2.25 »); null when it is not one. Negative quantities are refused. */
export function parseQuantity(text: string): number | null {
  const scaled = parseAmount(text, 3);
  if (scaled === null || scaled < 0) return null;
  return scaled / 1000;
}

/* ───────────────────────── Safe text: PDF, files, CSV ───────────────────────── */

/**
 * Text as the PDF draws it: no control characters (a line break stays), narrow no-break spaces
 * turned into plain no-break spaces (the standard PDF fonts lack U+202F), and bounded length.
 */
export function pdfText(text: string | undefined | null, max = 2000): string {
  if (!text) return "";
  return (
    String(text)
      .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "")
      .replace(/\u202f/g, "\u00a0")
      .replace(/−/g, "-")
      .slice(0, max)
  );
}

/** A file name from any text: letters, digits, dot, dash and underscore only. */
export function safeFileName(name: string, extension: string): string {
  const base =
    name
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^\w.-]+/g, "-")
      .replace(/^[.-]+|[.-]+$/g, "")
      .slice(0, 80) || "document";
  return `${base}.${extension}`;
}

/**
 * A CSV file, quoted where needed, with a BOM so spreadsheets read accents right. A text cell
 * starting like a formula (= + - @ tab, return) is neutralised with a quote so a spreadsheet
 * never runs it; real numbers stay numbers.
 */
export function toCsv(header: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const cell = (v: unknown) => {
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
    const raw = v === null || v === undefined ? "" : String(v);
    const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\ufeff${[header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}`;
}

/** Text folded for a search: lower case, without accents. */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();
}

/** Up to two initials of a name. */
export function initials(name: string): string {
  return name
    .trim()
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toLocaleUpperCase())
    .join("");
}

/** A short id for an item created in the browser. */
export function makeId(prefix = "id"): string {
  const rnd = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rnd}`;
}

/* ───────────────────────── Kanban ───────────────────────── */

export type BoardItem = { id: string; column: string };

/** The items of a column, in board order. */
export const columnItems = <T extends BoardItem>(items: readonly T[], column: string) => items.filter((i) => i.column === column);

/**
 * Moves an item to a column, at an index among that column's items (the end when out of range).
 * The other items keep their order; the array order is the board order.
 */
export function moveItem<T extends BoardItem>(items: readonly T[], id: string, column: string, index: number): T[] {
  const item = items.find((i) => i.id === id);
  if (!item) return [...items];
  const rest = items.filter((i) => i.id !== id);
  const moved = { ...item, column } as T;
  const target = rest.filter((i) => i.column === column);
  const at = Math.max(0, Math.min(index, target.length));
  if (target.length === 0) {
    // An empty column: put it after the last item of an earlier column in the rest order, or at the end.
    return [...rest, moved];
  }
  const anchor = at < target.length ? target[at] : target[target.length - 1];
  const anchorIndex = rest.indexOf(anchor);
  const out = [...rest];
  out.splice(at < target.length ? anchorIndex : anchorIndex + 1, 0, moved);
  return out;
}

/** Whether a column can take one more item: its limit is not reached (the item already in it does not count twice). */
export function hasRoom(items: readonly BoardItem[], column: { id: string; limit?: number }, itemId?: string): boolean {
  if (column.limit === undefined) return true;
  return items.filter((i) => i.column === column.id && i.id !== itemId).length < column.limit;
}

/* ───────────────────────── Issues ───────────────────────── */

export type IssuePriority = "urgent" | "high" | "medium" | "low" | "none";
export const PRIORITIES: readonly IssuePriority[] = ["urgent", "high", "medium", "low", "none"];

/** Groups in a given order; groups that are empty are kept, so a quick add can still reach them. */
export function groupBy<T>(items: readonly T[], key: (item: T) => string, order: readonly string[]): { id: string; items: T[] }[] {
  const groups = new Map<string, T[]>(order.map((id) => [id, []]));
  for (const item of items) {
    const id = key(item);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(item);
  }
  return [...groups].map(([id, list]) => ({ id, items: list }));
}

/** A YYYY-MM-DD due date read against today: overdue, today, soon (within 3 days) or later. */
export function dueState(due: string | undefined, today: string): "overdue" | "today" | "soon" | "later" | null {
  if (!due) return null;
  const d = daysBetween(today, due);
  return d < 0 ? "overdue" : d === 0 ? "today" : d <= 3 ? "soon" : "later";
}

/** Today as YYYY-MM-DD in the visitor's zone. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/* ───────────────────────── Transactions ───────────────────────── */

export type TransactionLike = { id: string; date: string; description: string; counterparty?: string; amount: number; category?: string | null };
export type TransactionFilter = { query?: string; direction?: "all" | "in" | "out"; category?: string | null };
export type TransactionSort = { by: "date" | "amount"; dir: "asc" | "desc" };

/** The transactions a search, a direction and a category keep. `category: ""` keeps the uncategorised ones. */
export function filterTransactions<T extends TransactionLike>(list: readonly T[], { query = "", direction = "all", category = null }: TransactionFilter): T[] {
  const q = fold(query.trim());
  return list.filter(
    (t) =>
      (direction === "all" || (direction === "in" ? t.amount > 0 : t.amount < 0)) &&
      (category === null || (category === "" ? !t.category : t.category === category)) &&
      (!q || fold(`${t.description} ${t.counterparty ?? ""}`).includes(q)),
  );
}

/** Sorted by date or amount; ties keep the given order. */
export function sortTransactions<T extends TransactionLike>(list: readonly T[], { by, dir }: TransactionSort): T[] {
  const sign = dir === "asc" ? 1 : -1;
  return list
    .map((t, i) => ({ t, i }))
    .sort((a, b) => {
      const d = by === "date" ? a.t.date.localeCompare(b.t.date) : a.t.amount - b.t.amount;
      return d !== 0 ? d * sign : a.i - b.i;
    })
    .map((x) => x.t);
}

/** Money in and money out of a list. */
export function cashFlow(list: readonly Pick<TransactionLike, "amount">[]): { in: number; out: number; net: number } {
  const inflow = sumMinor(list.filter((t) => t.amount > 0).map((t) => t.amount));
  const outflow = sumMinor(list.filter((t) => t.amount < 0).map((t) => t.amount));
  return { in: inflow, out: outflow, net: inflow + outflow };
}

/* ───────────────────────── Payment cards ───────────────────────── */

export type CardIssuer = "visa" | "mastercard" | "amex" | "discover" | "unknown";

const ISSUERS: { issuer: Exclude<CardIssuer, "unknown">; test: RegExp; lengths: number[]; cvc: number; label: string }[] = [
  { issuer: "amex", test: /^3[47]/, lengths: [15], cvc: 4, label: "American Express" },
  { issuer: "visa", test: /^4/, lengths: [13, 16, 19], cvc: 3, label: "Visa" },
  { issuer: "mastercard", test: /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/, lengths: [16], cvc: 3, label: "Mastercard" },
  { issuer: "discover", test: /^(6011|65|64[4-9])/, lengths: [16, 19], cvc: 3, label: "Discover" },
];

export const issuerLabel = (issuer: CardIssuer) => ISSUERS.find((i) => i.issuer === issuer)?.label ?? "";

/** The network of a card number, read from its first digits. */
export function detectIssuer(number: string): CardIssuer {
  const digits = number.replace(/\D/g, "");
  return ISSUERS.find((i) => i.test.test(digits))?.issuer ?? "unknown";
}

/** The longest number a network allows (16 when unknown). */
export const cardLength = (issuer: CardIssuer) => Math.max(...(ISSUERS.find((i) => i.issuer === issuer)?.lengths ?? [16]));
/** The security code length of a network. */
export const cvcLength = (issuer: CardIssuer) => ISSUERS.find((i) => i.issuer === issuer)?.cvc ?? 3;

/** Characters grouped as a card prints them: 4-4-4-4, or 4-6-5 for American Express. */
function groupChars(chars: string, issuer: CardIssuer): string {
  if (issuer === "amex") return [chars.slice(0, 4), chars.slice(4, 10), chars.slice(10)].filter(Boolean).join(" ");
  return (chars.match(/.{1,4}/g) ?? []).join(" ");
}

/** Digits grouped as the card prints them: 4-4-4-4, or 4-6-5 for American Express. */
export function groupCardNumber(number: string, issuer: CardIssuer = detectIssuer(number)): string {
  return groupChars(number.replace(/\D/g, "").slice(0, cardLength(issuer)), issuer);
}

/** The number as the card face shows it: grouped and padded with dots (16, or 15 for American Express). */
export function maskCardNumber(number: string, issuer: CardIssuer = detectIssuer(number)): string {
  const digits = number.replace(/\D/g, "").slice(0, cardLength(issuer));
  const face = issuer === "amex" ? 15 : 16;
  return groupChars(digits.padEnd(face, "•"), issuer);
}

/** The Luhn check every card number passes. */
export function luhn(number: string): boolean {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

/** A complete, plausible number: a length the network allows and a valid Luhn check. */
export function isCardNumberValid(number: string): boolean {
  const digits = number.replace(/\D/g, "");
  const issuer = detectIssuer(digits);
  const lengths = ISSUERS.find((i) => i.issuer === issuer)?.lengths ?? [12, 13, 14, 15, 16, 17, 18, 19];
  return lengths.includes(digits.length) && luhn(digits);
}

/** The expiry field as it is typed: « 0 » → « 0 », « 12 » → « 12 / », « 1228 » → « 12 / 28 »; « 4 » becomes « 04 / ». */
export function formatExpiryInput(text: string, deleting = false): string {
  let digits = text.replace(/\D/g, "").slice(0, 4);
  if (digits.length === 1 && Number(digits) > 1) digits = `0${digits}`;
  if (digits.length < 2) return digits;
  if (digits.length === 2) return deleting ? digits : `${digits} / `;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

/** Whether an expiry « MM / YY » is complete, a real month, and not past (the card works until the end of its month). */
export function expiryState(text: string, now: Date = new Date()): "empty" | "incomplete" | "invalid" | "expired" | "valid" {
  const digits = text.replace(/\D/g, "");
  if (!digits) return "empty";
  if (digits.length < 4) return "incomplete";
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2, 4));
  if (month < 1 || month > 12) return "invalid";
  const end = year * 12 + month;
  const current = now.getFullYear() * 12 + now.getMonth() + 1;
  if (end < current) return "expired";
  if (end > current + 12 * 20) return "invalid";
  return "valid";
}
