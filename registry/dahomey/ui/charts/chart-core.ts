/*
 * Pure helpers shared by the Dahomey charts: theme colours, number formatting,
 * scales and ticks, stacking, nearest point, deltas, percentages, heatmap
 * weeks and the text summary read by screen readers. No React, no DOM.
 */
import { scaleLinear } from "d3-scale";
import { formatNumber, type NumberFormat } from "@/components/dahomey/motion/format-number";

/* ------------------------------------------------------------------ data */

/** One row of data: a category or date under `x`, numbers under the series keys. */
export type Datum = Record<string, string | number | null | undefined>;

export type Series = {
  /** Key of the value in each datum. */
  key: string;
  /** Name shown in the legend, the tooltip and the table. */
  label: string;
  /** Any CSS colour. Default: the theme colours in order (see `seriesColor`). */
  color?: string;
  /** Dashed stroke, for a previous period or a forecast (line and area charts). */
  dashed?: boolean;
};

/** A NumberFormat (locale, decimals, prefix, suffix) or a function of the value. */
export type ValueFormat = NumberFormat | ((value: number) => string);

/* ---------------------------------------------------------------- colours */

/**
 * The theme colours, in the order series take them: the three brand colours, then two
 * foreground tints. They are CSS variables, so a chart follows the theme and the mode.
 */
export const SERIES_COLORS = [
  "var(--primary)",
  "var(--brand-2, var(--primary))",
  "var(--brand-3, var(--primary))",
  "color-mix(in srgb, var(--foreground) 52%, transparent)",
  "color-mix(in srgb, var(--foreground) 28%, transparent)",
] as const;

/** Colour of the n-th series: its own `color`, or the theme colours in a loop. */
export function seriesColor(index: number, color?: string): string {
  return color ?? SERIES_COLORS[((index % SERIES_COLORS.length) + SERIES_COLORS.length) % SERIES_COLORS.length];
}

/** A flat, opaque tint of a colour over the chart surface (no transparency stacking). */
export function tint(color: string, percent: number, base = "var(--chart-surface, var(--card, var(--background)))"): string {
  return `color-mix(in srgb, ${color} ${percent}%, ${base})`;
}

/** A see-through mix of the foreground, for grid lines, tracks and empty cells. */
export function ink(percent: number): string {
  return `color-mix(in srgb, var(--foreground) ${percent}%, transparent)`;
}

/* ------------------------------------------------------------- formatting */

/** Formats a value in full, fr-FR by default (« 12 480 », « 4,5 % »). */
export function formatValue(value: number, format?: ValueFormat): string {
  if (typeof format === "function") return format(value);
  return formatNumber(value, format);
}

const compactCache = new Map<string, Intl.NumberFormat>();

/**
 * Formats a value short, for axes (« 12,5 k », « 1,2 M »), with the prefix and suffix of the
 * format. Values under 10 000 stay whole numbers with grouping. A function format is used as is.
 */
export function formatCompact(value: number, format?: ValueFormat): string {
  if (typeof format === "function") return format(value);
  const { locale = "fr-FR", prefix = "", suffix = "" } = format ?? {};
  const safe = Number.isFinite(value) ? value : 0;
  if (Math.abs(safe) < 10_000) return formatNumber(safe, { ...format, decimals: format?.decimals ?? (Number.isInteger(safe) ? 0 : 1) });
  let f = compactCache.get(locale);
  if (!f) {
    f = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
    compactCache.set(locale, f);
  }
  return `${prefix}${f.format(safe)}${suffix}`;
}

/** Formats a ratio as a percentage: 0.124 → « 12,4 % » (fr-FR). */
export function formatPercent(ratio: number, decimals = 1, locale = "fr-FR"): string {
  const value = Number.isFinite(ratio) ? ratio * 100 : 0;
  const rounded = Number(value.toFixed(decimals));
  return formatNumber(rounded, { locale, decimals: Number.isInteger(rounded) ? 0 : decimals, suffix: locale.startsWith("fr") ? " %" : "%" });
}

/* ------------------------------------------------------------------ scales */

export type NiceScale = { domain: [number, number]; ticks: number[] };

/**
 * A rounded value domain and its ticks for a set of values. Zero is always included, so bars
 * and areas start from the baseline; `count` is a hint for the number of ticks.
 */
export function niceScale(values: number[], count = 4): NiceScale {
  const finite = values.filter((v) => Number.isFinite(v));
  let min = Math.min(0, ...finite);
  let max = Math.max(0, ...finite);
  if (min === max) max = min + 1;
  const scale = scaleLinear().domain([min, max]).nice(count);
  [min, max] = scale.domain() as [number, number];
  return { domain: [min, max], ticks: scale.ticks(count) };
}

/** The numeric value of a datum for a key, or null when it is missing or not a number. */
export function valueOf(d: Datum, key: string): number | null {
  const v = d[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/** Every value of the series, for the domain. */
export function seriesValues(data: Datum[], series: Series[]): number[] {
  const out: number[] = [];
  for (const d of data) for (const s of series) {
    const v = valueOf(d, s.key);
    if (v !== null) out.push(v);
  }
  return out;
}

/** A segment of a stack: from `y0` to `y1` in value units. */
export type StackSegment = { y0: number; y1: number; value: number };

/**
 * Stacks the series of each datum, in series order. Positive values grow up from zero and
 * negative values down from zero, each on their own; a missing value is an empty segment.
 */
export function stackSeries(data: Datum[], series: Series[]): StackSegment[][] {
  return data.map((d) => {
    let up = 0;
    let down = 0;
    return series.map((s) => {
      const value = valueOf(d, s.key) ?? 0;
      if (value >= 0) {
        const seg = { y0: up, y1: up + value, value };
        up += value;
        return seg;
      }
      const seg = { y0: down + value, y1: down, value };
      down += value;
      return seg;
    });
  });
}

/** The totals of the stacks, positive and negative, for the domain. */
export function stackExtent(stacks: StackSegment[][]): number[] {
  return stacks.flatMap((row) => row.flatMap((seg) => [seg.y0, seg.y1]));
}

/** Index of the position nearest to `px` (positions sorted ascending). -1 when empty. */
export function nearestIndex(positions: number[], px: number): number {
  if (!positions.length) return -1;
  let lo = 0;
  let hi = positions.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (positions[mid] < px) lo = mid;
    else hi = mid;
  }
  return Math.abs(positions[lo] - px) <= Math.abs(positions[hi] - px) ? lo : hi;
}

/**
 * Which tick labels to show so that they do not collide: every n-th index from 0, and always
 * the last one, which takes the place of the previous label when they would be too close.
 */
export function thinTicks(count: number, width: number, labelWidth: number): number[] {
  if (count <= 0) return [];
  const step = Math.max(1, Math.ceil((count * labelWidth) / Math.max(1, width)));
  const out: number[] = [];
  for (let i = 0; i < count; i += step) out.push(i);
  const last = count - 1;
  if (out[out.length - 1] !== last) {
    if (last - out[out.length - 1] >= step) out.push(last);
    else if (out.length > 1) out[out.length - 1] = last;
  }
  return out;
}

/* ------------------------------------------------------------------ deltas */

export type Delta = { ratio: number; direction: "up" | "down" | "flat" };

/** Change from `previous` to `current`, as a ratio (0.12 = +12 %). Null when there is no base. */
export function delta(current: number, previous: number | null | undefined): Delta | null {
  if (previous === null || previous === undefined || !Number.isFinite(previous) || !Number.isFinite(current)) return null;
  if (previous === 0) return current === 0 ? { ratio: 0, direction: "flat" } : null;
  const ratio = (current - previous) / Math.abs(previous);
  const direction = Math.abs(ratio) < 0.0005 ? "flat" : ratio > 0 ? "up" : "down";
  return { ratio, direction };
}

/**
 * Whole percentages that always add up to 100 (largest remainder), for a donut legend.
 * All zero gives all zero.
 */
export function percentages(values: number[], decimals = 0): number[] {
  const safe = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = safe.reduce((a, b) => a + b, 0);
  if (!total) return safe.map(() => 0);
  const unit = 10 ** decimals;
  const target = 100 * unit;
  const raw = safe.map((v) => (v / total) * target);
  const floors = raw.map(Math.floor);
  let rest = target - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (rest <= 0) break;
    floors[i] += 1;
    rest -= 1;
  }
  return floors.map((f) => f / unit);
}

/* ----------------------------------------------------------------- heatmap */

export type HeatDay = { date: Date; key: string; value: number | null };

/** yyyy-MM-dd of a local date. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parses yyyy-MM-dd as a local date (not UTC), or passes a Date through. */
export function toDay(value: string | Date): Date {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/**
 * The weeks of a calendar heatmap from `from` to `to`, both included: one column per week,
 * seven rows (Monday first by default). Days outside the range are null so the grid stays square.
 */
export function heatWeeks(from: Date, to: Date, values: Map<string, number>, weekStartsOn = 1): (HeatDay | null)[][] {
  const start = toDay(from);
  const end = toDay(to);
  const lead = (start.getDay() - weekStartsOn + 7) % 7;
  const cursor = new Date(start);
  cursor.setDate(cursor.getDate() - lead);
  const weeks: (HeatDay | null)[][] = [];
  while (cursor <= end) {
    const week: (HeatDay | null)[] = [];
    for (let i = 0; i < 7; i++) {
      const inRange = cursor >= start && cursor <= end;
      const key = dayKey(cursor);
      week.push(inRange ? { date: new Date(cursor), key, value: values.get(key) ?? null } : null);
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/**
 * The level of a value from 0 (none) to `levels - 1` (highest), on a linear scale of `max`.
 * Any value above zero gets at least level 1, so activity is never shown as empty.
 */
export function heatLevel(value: number | null, max: number, levels = 5): number {
  if (value === null || !Number.isFinite(value) || value <= 0 || max <= 0) return 0;
  return Math.min(levels - 1, Math.max(1, Math.ceil((value / max) * (levels - 1))));
}

/* ----------------------------------------------------------------- summary */

/**
 * A one-paragraph summary of series over x, read by screen readers next to the data table:
 * first and last value, and the peak with its x, for each series.
 */
export function describeSeries(data: Datum[], x: string, series: Series[], format?: ValueFormat, locale = "fr-FR"): string {
  if (!data.length) return locale.startsWith("fr") ? "Aucune donnée." : "No data.";
  const fr = locale.startsWith("fr");
  const first = String(data[0][x] ?? "");
  const last = String(data[data.length - 1][x] ?? "");
  const parts = series.map((s) => {
    const points = data.map((d) => ({ x: String(d[x] ?? ""), v: valueOf(d, s.key) })).filter((p): p is { x: string; v: number } => p.v !== null);
    if (!points.length) return fr ? `${s.label} : aucune valeur` : `${s.label}: no values`;
    const peak = points.reduce((a, b) => (b.v > a.v ? b : a));
    const from = formatValue(points[0].v, format);
    const to = formatValue(points[points.length - 1].v, format);
    const top = formatValue(peak.v, format);
    return fr ? `${s.label} : de ${from} à ${to}, au plus haut ${top} (${peak.x})` : `${s.label}: from ${from} to ${to}, peak ${top} (${peak.x})`;
  });
  const span = first === last ? first : fr ? `de ${first} à ${last}` : `from ${first} to ${last}`;
  return `${span}. ${parts.join(" ; ")}.`;
}
