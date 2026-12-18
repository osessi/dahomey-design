/*
 * The visitor's cookie choice, as a site stores and reads it. Pure (no DOM), so it is tested on
 * its own and shared by the banner and by anything that must wait for consent.
 *
 * Stored in one first-party cookie with the version of the choice and the date it was made. A
 * choice made under another version, or older than its maximum age, is no choice: the banner
 * asks again. Strictly necessary storage is never a choice.
 */

export type ConsentChoice = Record<string, boolean>;
export type ConsentRecord = { version: number; decidedAt: string; choice: ConsentChoice };

export type ConsentOptions = {
  /** Cookie name. */
  name: string;
  /** Raise it when the categories or what they cover change: everyone is asked again. */
  version: number;
  /** Seconds a choice is kept. Six months by default (CNIL guidance). */
  maxAge: number;
  /** The optional categories, by id. */
  categories: readonly string[];
};

export const SIX_MONTHS = 180 * 24 * 60 * 60;

/** Every optional category off: the default before any choice, whatever the signal. */
export function noneOf(categories: readonly string[]): ConsentChoice {
  return Object.fromEntries(categories.map((c) => [c, false]));
}

export function allOf(categories: readonly string[]): ConsentChoice {
  return Object.fromEntries(categories.map((c) => [c, true]));
}

/** The cookie value for a choice made at `now`: only the known categories are kept. */
export function serializeConsent(choice: ConsentChoice, options: Pick<ConsentOptions, "version" | "categories">, now: Date): string {
  const c = Object.fromEntries(options.categories.map((id) => [id, choice[id] ? 1 : 0]));
  return encodeURIComponent(JSON.stringify({ v: options.version, at: now.toISOString(), c }));
}

/** The current choice in a `document.cookie` string, or null when there is none to honour. */
export function readConsent(cookies: string, options: ConsentOptions, now: Date): ConsentRecord | null {
  const entry = cookies
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${options.name}=`));
  if (!entry) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(decodeURIComponent(entry.slice(options.name.length + 1)));
  } catch {
    return null;
  }
  if (typeof raw !== "object" || raw === null) return null;
  const { v, at, c } = raw as Record<string, unknown>;
  if (v !== options.version || typeof at !== "string" || typeof c !== "object" || c === null) return null;
  const decided = Date.parse(at);
  if (!Number.isFinite(decided) || decided > now.getTime() + 60_000) return null;
  if (now.getTime() - decided > options.maxAge * 1000) return null;
  const values = c as Record<string, unknown>;
  const choice: ConsentChoice = {};
  for (const id of options.categories) {
    if (values[id] !== 0 && values[id] !== 1) return null;
    choice[id] = values[id] === 1;
  }
  return { version: v, decidedAt: at, choice };
}

/** Whether a category may run: false until the visitor said yes under the current version. */
export function hasConsent(category: string, cookies: string, options: ConsentOptions, now: Date): boolean {
  return readConsent(cookies, options, now)?.choice[category] === true;
}
