/**
 * Number formatting shared by the animated number items: one `Intl.NumberFormat`
 * per locale and options, cached, plus the helpers the odometer needs to roll
 * each digit on its own.
 */

export type NumberFormat = {
  /** BCP 47 locale, e.g. "fr-FR" (narrow no-break space between thousands). Default "fr-FR". */
  locale?: string;
  /** Fixed number of decimals. Default: as many as the value has, up to 2. */
  decimals?: number;
  /** Text before the number, e.g. "€" or "+". */
  prefix?: string;
  /** Text after the number, e.g. " %" or " k". */
  suffix?: string;
  /** Group thousands. Default true. */
  grouping?: boolean;
};

const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, decimals: number, grouping: boolean): Intl.NumberFormat {
  const key = `${locale}|${decimals}|${grouping}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouping });
    cache.set(key, f);
  }
  return f;
}

/** Number of decimals a value is written with, capped at `max`. */
export function decimalsOf(value: number, max = 2): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
  const text = String(value);
  const exp = /e-(\d+)$/.exec(text);
  if (exp) return Math.min(max, Number(exp[1]));
  return Math.min(max, text.split(".")[1]?.length ?? 0);
}

/** Formats a number for display: locale grouping, fixed decimals, prefix and suffix. Not finite reads as 0. */
export function formatNumber(value: number, options: NumberFormat = {}): string {
  const { locale = "fr-FR", prefix = "", suffix = "", grouping = true } = options;
  const safe = Number.isFinite(value) ? value : 0;
  const decimals = options.decimals ?? decimalsOf(safe);
  return `${prefix}${formatter(locale, decimals, grouping).format(safe)}${suffix}`;
}

export type Glyph = { kind: "digit"; digit: number } | { kind: "symbol"; char: string };

/** Splits formatted text into digits, which roll, and other characters, which stay. */
export function glyphs(text: string): Glyph[] {
  return [...text].map((char) => (/[0-9]/.test(char) ? { kind: "digit", digit: Number(char) } : { kind: "symbol", char }));
}

/**
 * Stable keys for the glyphs, counted from the right, so the units column keeps its key
 * when the number grows a digit on the left (12 → 120 adds a column, it does not reshuffle).
 */
export function glyphKeys(list: Glyph[]): string[] {
  let digit = 0;
  let symbol = 0;
  const keys: string[] = [];
  for (let i = list.length - 1; i >= 0; i--) keys[i] = list[i].kind === "digit" ? `d${digit++}` : `s${symbol++}`;
  return keys;
}
