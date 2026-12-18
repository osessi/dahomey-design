/*
 * The pure core of the Dahomey application family (shell, settings, notifications,
 * onboarding): matching the current page, codes, dates, secrets, webhook addresses,
 * audit actions and progress. No React, no DOM: usable on the server and in tests.
 */

export type AppLocale = "fr" | "en";

/* ───────────────────────── Navigation ───────────────────────── */

/**
 * The entry that owns a page: the longest href that equals the path or is a folder of it.
 * « /ecole/x » does not stay lit on « /ecole/x/classes » when that has its own entry.
 */
export function activeHref(hrefs: readonly string[], pathname: string): string | undefined {
  const path = trimSlash(pathname.split(/[?#]/)[0]);
  return hrefs
    .filter((h) => {
      const href = trimSlash(h.split(/[?#]/)[0]);
      return path === href || (href !== "" && path.startsWith(`${href}/`)) || (href === "" && path === "");
    })
    .sort((a, b) => b.length - a.length)[0];
}

const trimSlash = (s: string) => (s.length > 1 ? s.replace(/\/+$/, "") : s === "/" ? "" : s);

/** A count as a badge shows it: 0 shows nothing, past the cap « 99+ ». */
export function countLabel(count: number | undefined, cap = 99): string | null {
  if (!count || count <= 0 || !Number.isFinite(count)) return null;
  return count > cap ? `${cap}+` : String(Math.floor(count));
}

/** Up to two initials of a name, for an avatar without a picture. */
export function initials(name: string): string {
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toLocaleUpperCase())
    .join("");
}

/** Text folded for a search: lower case, without accents. */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();
}

/* ───────────────────────── One-time codes ───────────────────────── */

export type OtpMode = "numeric" | "alphanumeric";

/** What a code field keeps of a typed or pasted text: digits only, or letters and digits in lower case. */
export function sanitizeOtp(raw: string, mode: OtpMode, length: number): string {
  const cleaned = mode === "numeric" ? raw.replace(/\D/g, "") : raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleaned.slice(0, length);
}

/** The cells of a code split into groups (6 in groups of 3: [[0,1,2],[3,4,5]]). */
export function otpGroups(length: number, group: number): number[][] {
  const size = Math.max(1, group || length);
  const out: number[][] = [];
  for (let i = 0; i < length; i += size) out.push(Array.from({ length: Math.min(size, length - i) }, (_, k) => i + k));
  return out;
}

/* ───────────────────────── Dates ───────────────────────── */

const toDate = (d: Date | string | number) => (d instanceof Date ? d : new Date(d));

/** « il y a 5 min », « hier », « dans 2 jours »: the largest unit that fits. Under 45 s: « à l'instant ». */
export function relativeTime(date: Date | string | number, now: Date | number = Date.now(), locale: AppLocale = "fr"): string {
  const diff = (toDate(date).getTime() - toDate(now).getTime()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return locale === "fr" ? "à l'instant" : "just now";

  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["minute", 60],
    ["hour", 3600],
    ["day", 86400],
    ["week", 604800],
    ["month", 2629800],
    ["year", 31557600],
  ];
  let unit: Intl.RelativeTimeFormatUnit = "minute";
  let size = 60;
  for (const [u, s] of units) if (abs >= s * (u === "minute" ? 1 : 0.95)) [unit, size] = [u, s];
  // Short units read well up to days (« il y a 5 min »); weeks, months and years are spelled out (« il y a 2 mois »).
  const style = unit === "minute" || unit === "hour" ? "short" : "long";
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }).format(Math.round(diff / size), unit);
}

export type DayBucket = "today" | "yesterday" | "week" | "earlier";

/** Where a date falls for a list grouped by day, in the reader's local time. */
export function dayBucket(date: Date | string | number, now: Date | number = Date.now()): DayBucket {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(toDate(now)) - start(toDate(date))) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return "week";
  return "earlier";
}

export const BUCKET_LABELS: Record<AppLocale, Record<DayBucket, string>> = {
  fr: { today: "Aujourd'hui", yesterday: "Hier", week: "Cette semaine", earlier: "Plus tôt" },
  en: { today: "Today", yesterday: "Yesterday", week: "This week", earlier: "Earlier" },
};

/** Items grouped by day bucket, newest first, empty buckets left out. */
export function groupByDay<T>(items: readonly T[], at: (item: T) => Date | string | number, now: Date | number = Date.now()): { bucket: DayBucket; items: T[] }[] {
  const order: DayBucket[] = ["today", "yesterday", "week", "earlier"];
  const sorted = [...items].sort((a, b) => toDate(at(b)).getTime() - toDate(at(a)).getTime());
  return order.map((bucket) => ({ bucket, items: sorted.filter((i) => dayBucket(at(i), now) === bucket) })).filter((g) => g.items.length > 0);
}

/** A calendar day header, « mardi 8 décembre ». */
export function dayTitle(date: Date | string | number, locale: AppLocale = "fr"): string {
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(toDate(date));
}

/** « 14:05 » in the reader's local time. */
export function clock(date: Date | string | number, locale: AppLocale = "fr"): string {
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(toDate(date));
}

/** « 8 déc. 2026 ». */
export function shortDate(date: Date | string | number, locale: AppLocale = "fr"): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(toDate(date));
}

/* ───────────────────────── Secrets ───────────────────────── */

const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * A random secret from the platform's CSPRNG: `<prefix>_<n characters>`, unambiguous letters only.
 * For demos and local tools: a real product mints its keys on the server and keeps only a hash.
 */
export function generateSecret(prefix: string, size = 32): string {
  // Rejection sampling keeps every character equally likely: bytes past the last full cycle are dropped.
  const limit = 256 - (256 % ALPHABET.length);
  let body = "";
  while (body.length < size) {
    const bytes = new Uint8Array(size * 2);
    globalThis.crypto.getRandomValues(bytes);
    for (const b of bytes) if (b < limit && body.length < size) body += ALPHABET[b % ALPHABET.length];
  }
  return prefix ? `${prefix}_${body}` : body;
}

/** What may be shown of a secret once it was revealed: its prefix and the first 4 characters. */
export function maskSecret(secret: string): string {
  const cut = secret.lastIndexOf("_");
  const prefix = cut >= 0 ? secret.slice(0, cut + 1) : "";
  const body = cut >= 0 ? secret.slice(cut + 1) : secret;
  return `${prefix}${body.slice(0, 4)}…`;
}

/* ───────────────────────── Webhooks ───────────────────────── */

export type UrlProblem = "empty" | "invalid" | "not-https" | "private" | "credentials";

/**
 * Why an endpoint address is refused, or null when it is fine: https only, no user:password,
 * no localhost or private network (a webhook must reach a public server).
 */
export function endpointProblem(raw: string): UrlProblem | null {
  const text = raw.trim();
  if (!text) return "empty";
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return "invalid";
  }
  if (url.protocol !== "https:") return "not-https";
  if (url.username || url.password) return "credentials";
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host.includes(".") && !host.includes(":")) return "private";
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return "private";
  const v4 = host.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)) return "private";
  }
  if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")) return "private";
  return null;
}

export const URL_PROBLEMS: Record<AppLocale, Record<UrlProblem, string>> = {
  fr: {
    empty: "Indique l'adresse qui recevra les évènements.",
    invalid: "Ce n'est pas une adresse web complète, par exemple https://exemple.com/webhooks.",
    "not-https": "L'adresse doit commencer par https:// : les évènements voyagent chiffrés.",
    private: "Cette adresse n'est pas joignable depuis internet (réseau local ou privé).",
    credentials: "Retire l'identifiant et le mot de passe de l'adresse : la signature suffit.",
  },
  en: {
    empty: "Enter the address that will receive the events.",
    invalid: "This is not a complete web address, for example https://example.com/webhooks.",
    "not-https": "The address must start with https:// so events travel encrypted.",
    private: "This address cannot be reached from the internet (local or private network).",
    credentials: "Remove the user name and password from the address: the signature is enough.",
  },
};

/** The share of deliveries that arrived, in whole percent, or null with no delivery yet. */
export function successRate(deliveries: readonly { ok: boolean }[]): number | null {
  if (deliveries.length === 0) return null;
  return Math.round((deliveries.filter((d) => d.ok).length / deliveries.length) * 100);
}

/* ───────────────────────── Audit ───────────────────────── */

export type AuditKind = "create" | "update" | "delete" | "access";

/** The nature of an action, read from its last verb: `member.invite` creates, `key.revoke` deletes. */
export function auditKind(action: string): AuditKind {
  const verb = (action.split(".").pop() ?? "").toLowerCase();
  if (/^(create|add|invite|import|enable|connect|grant|upload|publish|join)$/.test(verb)) return "create";
  if (/^(delete|remove|revoke|archive|disable|disconnect|cancel|purge|leave|ban)$/.test(verb)) return "delete";
  if (/^(read|view|export|download|login|sign_in|signin|access)$/.test(verb)) return "access";
  return "update";
}

/** A change list from two snapshots: the keys whose value differs, in a stable order. */
export function diffFields(before: Record<string, unknown> = {}, after: Record<string, unknown> = {}): { field: string; from: unknown; to: unknown }[] {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  return keys.filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map((field) => ({ field, from: before[field], to: after[field] }));
}

/** A CSV file of rows, quoted where needed, with a BOM so spreadsheets read accents right. */
export function toCsv(header: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const cell = (v: unknown) => {
    const raw = v === null || v === undefined ? "" : String(v);
    // A cell starting like a formula is neutralised so a spreadsheet does not run it.
    const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `﻿${[header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}`;
}

/* ───────────────────────── Progress ───────────────────────── */

export type StepStatus = "done" | "current" | "pending" | "optional";

/** How far a checklist is: the required steps done out of the required steps (optional ones apart). */
export function progressOf(items: readonly { status: StepStatus }[]): { done: number; total: number; ratio: number; complete: boolean } {
  const required = items.filter((i) => i.status !== "optional");
  const done = required.filter((i) => i.status === "done").length;
  const total = required.length;
  return { done, total, ratio: total === 0 ? 1 : done / total, complete: done === total };
}

/** Statuses from a position: before it done, at it current, after it pending (optional steps stay optional unless done). */
export function statusesFor<T extends { optional?: boolean }>(steps: readonly T[], current: number, done: ReadonlySet<number> = new Set()): StepStatus[] {
  return steps.map((s, i) => (i < current || done.has(i) ? "done" : i === current ? "current" : s.optional ? "optional" : "pending"));
}

/* ───────────────────────── Members ───────────────────────── */

/** E-mail addresses from a pasted text (commas, spaces, semicolons, new lines), deduplicated, in lower case. */
export function parseEmails(text: string): { valid: string[]; invalid: string[] } {
  const parts = text.split(/[\s,;]+/).map((s) => s.trim().replace(/^<|>$/g, "")).filter(Boolean);
  const valid: string[] = [];
  const invalid: string[] = [];
  for (const p of parts) {
    const e = p.toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) {
      if (!valid.includes(e)) valid.push(e);
    } else if (!invalid.includes(p)) invalid.push(p);
  }
  return { valid, invalid };
}

/** Whether removing or demoting a member would leave the team without an owner. */
export function wouldOrphan(members: readonly { id: string; role: string; status?: string }[], id: string, nextRole?: string): boolean {
  const owners = members.filter((m) => m.role === "owner" && m.status !== "invited");
  const target = members.find((m) => m.id === id);
  if (!target || target.role !== "owner") return false;
  if (nextRole === "owner") return false;
  return owners.length <= 1;
}
