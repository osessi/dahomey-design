/*
 * Pure helpers for the app screens of the showcase family: no React, no DOM, so every rule the
 * screens follow (what a download has left, which shuttle takes whom, how MRR moves, what a
 * template becomes once filled…) is tested on its own.
 */

/** Keeps a number between two bounds. */
export const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ---------------------------------------------------------------- bytes */

const UNITS = ["o", "Ko", "Mo", "Go", "To"];
const UNITS_EN = ["B", "KB", "MB", "GB", "TB"];

/** A size in bytes, said with one decimal past the kilobyte: « 12,4 Mo », « 12.4 MB ». */
export function formatBytes(bytes: number, locale: "fr" | "en" = "fr"): string {
  const units = locale === "fr" ? UNITS : UNITS_EN;
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1000 && u < units.length - 1) {
    n /= 1000;
    u++;
  }
  const digits = u === 0 || n >= 100 ? 0 : 1;
  return `${n.toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${units[u]}`;
}

/** Seconds as a short wait: « 8 s », « 2 min 05 », « 1 h 12 ». */
export function formatWait(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, "0")}`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

/** What a transfer has left: the share done (0..1) and the seconds to go at `rate` bytes/s (null when stalled). */
export function transferLeft(done: number, total: number, rate: number): { ratio: number; seconds: number | null } {
  const ratio = total > 0 ? clampNumber(done / total, 0, 1) : 0;
  const seconds = rate > 0 ? Math.max(0, total - done) / rate : null;
  return { ratio, seconds };
}

/* ---------------------------------------------------------------- search */

/** Lower case, without accents or tone marks, for matching « eleve » to « Élève ». */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * Ranks entries against a query: a headword that starts with the query first, then a headword
 * that contains it, then a match in the other fields. Empty query: nothing.
 */
export function rankEntries<T>(entries: T[], query: string, head: (e: T) => string, rest: (e: T) => string): T[] {
  const q = fold(query.trim());
  if (!q) return [];
  const scored: { e: T; score: number; i: number }[] = [];
  entries.forEach((e, i) => {
    const h = fold(head(e));
    const score = h.startsWith(q) ? 0 : h.includes(q) ? 1 : fold(rest(e)).includes(q) ? 2 : -1;
    if (score >= 0) scored.push({ e, score, i });
  });
  return scored.sort((a, b) => a.score - b.score || a.i - b.i).map((s) => s.e);
}

/** Splits a text around the matches of a query (accent-blind), for highlighting. */
export function splitMatch(text: string, query: string): { text: string; match: boolean }[] {
  const q = fold(query.trim());
  if (!q) return [{ text, match: false }];
  const f = fold(text);
  // Folding can change the length (ligatures are rare in practice); fall back to no highlight.
  if (f.length !== text.length) return [{ text, match: false }];
  const out: { text: string; match: boolean }[] = [];
  let at = 0;
  for (let i = f.indexOf(q); i >= 0; i = f.indexOf(q, i + q.length)) {
    if (i > at) out.push({ text: text.slice(at, i), match: false });
    out.push({ text: text.slice(i, i + q.length), match: true });
    at = i + q.length;
  }
  if (at < text.length) out.push({ text: text.slice(at), match: false });
  return out;
}

/* ---------------------------------------------------------------- rooming */

export type Room = { id: string; name: string; beds: number };

/** Who sleeps where: room id → guest ids. Guests not in any room are unassigned. */
export type Rooming = Record<string, string[]>;

/** Moves a guest into a room (or out of every room with `null`); refuses a full room by returning the rooming unchanged. */
export function assignGuest(rooming: Rooming, rooms: Room[], guest: string, roomId: string | null): Rooming {
  const next: Rooming = {};
  for (const r of rooms) next[r.id] = (rooming[r.id] ?? []).filter((g) => g !== guest);
  if (roomId === null) return next;
  const room = rooms.find((r) => r.id === roomId);
  if (!room) return rooming;
  if ((rooming[roomId] ?? []).includes(guest)) return rooming;
  if (next[roomId].length >= room.beds) return rooming;
  next[roomId] = [...next[roomId], guest];
  return next;
}

/** The guests in no room, in the given order. */
export function unassigned(rooming: Rooming, guests: string[]): string[] {
  const placed = new Set(Object.values(rooming).flat());
  return guests.filter((g) => !placed.has(g));
}

/* ---------------------------------------------------------------- transfers */

export type Arrival = { id: string; name: string; /** Minutes after midnight. */ at: number; flight?: string };
export type Shuttle = { leaves: number; riders: Arrival[] };

/**
 * Groups arrivals into shuttles: a shuttle waits for the first rider plus `window` minutes and
 * takes at most `seats`; it leaves when its last rider lands. Arrivals are sorted by time.
 */
export function groupShuttles(arrivals: Arrival[], window: number, seats: number): Shuttle[] {
  const sorted = [...arrivals].sort((a, b) => a.at - b.at);
  const out: Shuttle[] = [];
  for (const a of sorted) {
    const last = out[out.length - 1];
    if (last && a.at - last.riders[0].at <= window && last.riders.length < Math.max(1, seats)) {
      last.riders.push(a);
      last.leaves = a.at;
    } else out.push({ leaves: a.at, riders: [a] });
  }
  return out;
}

/** Minutes after midnight as « 07:45 ». */
export function clock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/* ---------------------------------------------------------------- MRR */

export type MrrMonth = { month: string; added: number; expansion: number; contraction: number; churned: number };

/** Runs the months forward from a starting MRR: each month ends at start + added + expansion − contraction − churned. */
export function mrrSeries(start: number, months: MrrMonth[]): (MrrMonth & { mrr: number; net: number })[] {
  let mrr = start;
  return months.map((m) => {
    const net = m.added + m.expansion - m.contraction - m.churned;
    mrr += net;
    return { ...m, mrr, net };
  });
}

/** The growth from one value to the next, as a ratio (0.05 = +5 %); 0 from nothing. */
export const growth = (from: number, to: number) => (from === 0 ? 0 : (to - from) / Math.abs(from));

/* ---------------------------------------------------------------- dates */

const DAY = 86_400_000;

/** A date moved by whole days. */
export const addDays = (date: Date | string | number, days: number) => new Date(new Date(date).getTime() + days * DAY);

/** Whole days from one date to another (a started day counts, never below 0). */
export const daysUntil = (to: Date | string | number, from: Date | string | number) => Math.max(0, Math.ceil((new Date(to).getTime() - new Date(from).getTime()) / DAY));

/** How far `now` is through a term, 0..1. */
export function termProgress(start: Date | string | number, end: Date | string | number, now: Date | string | number): number {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (e <= s) return 1;
  return clampNumber((new Date(now).getTime() - s) / (e - s), 0, 1);
}

/** Whether a date-limited mark is still to show: true before `until`, false from it on (and for an invalid date). */
export function isStillNew(until: Date | string | number, now: Date | string | number = Date.now()): boolean {
  const u = new Date(until).getTime();
  return Number.isFinite(u) && new Date(now).getTime() < u;
}

/* ---------------------------------------------------------------- templates */

const VAR = /\{\{\s*([\p{L}\p{N}_.-]+)\s*\}\}/gu;

/** The variables a template uses, once each, in order of first use. */
export function templateVariables(template: string): string[] {
  return [...new Set([...template.matchAll(VAR)].map((m) => m[1]))];
}

/** Splits a template into text and variable parts, filled from `values` when given. */
export function fillTemplate(template: string, values: Record<string, string> = {}): { text: string; variable?: string; missing?: boolean }[] {
  const out: { text: string; variable?: string; missing?: boolean }[] = [];
  let at = 0;
  for (const m of template.matchAll(VAR)) {
    if (m.index! > at) out.push({ text: template.slice(at, m.index) });
    const v = values[m[1]];
    out.push({ text: v ?? m[1], variable: m[1], missing: v === undefined || v === "" });
    at = m.index! + m[0].length;
  }
  if (at < template.length) out.push({ text: template.slice(at) });
  return out;
}

/** A template with its variables replaced (unknown ones kept as they are). */
export const renderTemplate = (template: string, values: Record<string, string>) =>
  fillTemplate(template, values)
    .map((p) => (p.variable && p.missing ? `{{${p.variable}}}` : p.text))
    .join("");

/* ---------------------------------------------------------------- traces */

export type TraceSpan = { id: string; /** ms from the start of the run. */ start: number; duration: number };

/** The total length of a run: the end of its last span. */
export const traceLength = (spans: TraceSpan[]) => spans.reduce((m, s) => Math.max(m, s.start + s.duration), 0);

/** Where each span stands at time `t`: waiting, running (with its share) or done. */
export function spanState(span: TraceSpan, t: number): { state: "waiting" | "running" | "done"; ratio: number } {
  if (t < span.start) return { state: "waiting", ratio: 0 };
  if (t >= span.start + span.duration) return { state: "done", ratio: 1 };
  return { state: "running", ratio: span.duration > 0 ? (t - span.start) / span.duration : 1 };
}

/** A duration in ms said short: « 420 ms », « 1,8 s », « 2 min 05 ». */
export function formatMs(ms: number, locale: "fr" | "en" = "fr"): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 1 })} s`;
  return formatWait(ms / 1000);
}

/* ---------------------------------------------------------------- lists */

/** Moves an item of a list from one index to another (clamped), returning a new list. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length) return list;
  const target = clampNumber(to, 0, list.length - 1);
  if (target === from) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(target, 0, item);
  return next;
}

/** Inserts an item at an index (clamped), returning a new list. */
export function insertAt<T>(list: T[], index: number, item: T): T[] {
  const next = [...list];
  next.splice(clampNumber(index, 0, list.length), 0, item);
  return next;
}

/** A money amount in minor units, formatted: 125000 → « 1 250,00 € ». */
export function money(minor: number, currency = "EUR", locale = "fr-FR"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 100);
}
