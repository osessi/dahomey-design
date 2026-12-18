/*
 * Pure rules shared by the site and app pieces of the showcase family (contact hours, the card
 * fan, plans and credits, loyalty tiers, files, activity, pipelines, the org chart, ratings,
 * schedules, attendance): no React, no DOM, each tested on its own.
 */

/** Keeps a number between two bounds. */
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ------------------------------------------------------------------ contact hours */

export type OpeningHours = {
  /** Open days, 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** « 09:00 ». */
  from: string;
  /** « 18:00 ». */
  to: string;
  /** An IANA zone, « Africa/Porto-Novo »; the visitor's zone when absent. */
  timeZone?: string;
};

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** The weekday and minute of the day of a date, in a time zone. */
export function zonedClock(date: Date, timeZone?: string): { day: number; minute: number } {
  if (!timeZone) return { day: date.getDay(), minute: date.getHours() * 60 + date.getMinutes() };
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minute: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Whether a team is reachable at `date`, and when it opens next (a weekday and « 09:00 ») if not. */
export function openingState(hours: OpeningHours, date: Date): { open: boolean; next?: { day: number; at: string } } {
  const { day, minute } = zonedClock(date, hours.timeZone);
  const from = minutesOf(hours.from);
  const to = minutesOf(hours.to);
  if (hours.days.includes(day) && minute >= from && minute < to) return { open: true };
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7;
    if (!hours.days.includes(d)) continue;
    if (i === 0 && minute >= from) continue;
    return { open: false, next: { day: d, at: hours.from } };
  }
  return { open: false };
}

/* ------------------------------------------------------------------ reading */

/** Minutes to read a text, at least one (220 words a minute by default). */
export function readingMinutes(text: string, wordsPerMinute = 220): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}

/* ------------------------------------------------------------------ card fan */

/**
 * Where a card sits in the fan, from its offset to the active card (0 = the active one, -1 its
 * left neighbour…): turned around a point below the fan, lowered and set back as it moves out.
 * Cards farther than `reach` are hidden.
 */
export function fanPose(offset: number, { spread = 9, step = 46, reach = 3 } = {}) {
  const d = Math.abs(offset);
  return {
    rotate: offset * spread,
    x: offset * step * (1 - 0.12 * Math.max(0, d - 1)),
    y: d * d * 3 + d * 5,
    scale: 1 - Math.min(d, reach) * 0.06,
    z: 100 - d,
    hidden: d > reach,
  };
}

/* ------------------------------------------------------------------ plans and credits */

export type BillingPeriod = "month" | "year";

export type PlanPrice = {
  /** Per seat and per month, paid monthly, in minor units. */
  monthly: number;
  /** Per seat and per month, paid yearly, in minor units. */
  yearly: number;
};

/** What a plan costs for `seats` seats: per month, per billing (a month or a year), and the yearly saving. */
export function planTotal(price: PlanPrice, seats: number, period: BillingPeriod) {
  const n = Math.max(1, Math.round(seats));
  const perMonth = (period === "year" ? price.yearly : price.monthly) * n;
  const perBilling = period === "year" ? perMonth * 12 : perMonth;
  const yearlySaving = Math.max(0, (price.monthly - price.yearly) * n * 12);
  return { perMonth, perBilling, yearlySaving };
}

/** How much cheaper per credit a pack is than the reference (the dearest per credit), in whole percent. */
export function packSaving(pack: { credits: number; price: number }, packs: { credits: number; price: number }[]): number {
  const unit = (p: { credits: number; price: number }) => p.price / Math.max(1, p.credits);
  const reference = Math.max(...packs.map(unit));
  if (!(reference > 0)) return 0;
  return Math.max(0, Math.round((1 - unit(pack) / reference) * 100));
}

/* ------------------------------------------------------------------ loyalty */

export type Tier = { name: string; from: number };

/** The tier a balance reaches, the next one and the share of the way there (1 at the top tier). */
export function tierProgress(points: number, tiers: Tier[]) {
  const sorted = [...tiers].sort((a, b) => a.from - b.from);
  let index = 0;
  sorted.forEach((t, i) => {
    if (points >= t.from) index = i;
  });
  const current = sorted[index];
  const next = sorted[index + 1];
  const share = next ? clamp((points - current.from) / (next.from - current.from), 0, 1) : 1;
  return { index, current, next, share, missing: next ? Math.max(0, next.from - points) : 0 };
}

/* ------------------------------------------------------------------ files */

/** A size in bytes, in the units people read: « 840 o », « 1,2 Mo » (or B, KB, MB in English). */
export function formatBytes(bytes: number, locale: "fr" | "en" = "fr"): string {
  const units = locale === "fr" ? ["o", "Ko", "Mo", "Go", "To"] : ["B", "KB", "MB", "GB", "TB"];
  let value = Math.max(0, bytes);
  let u = 0;
  while (value >= 1000 && u < units.length - 1) {
    value /= 1000;
    u++;
  }
  const digits = u === 0 || value >= 10 ? 0 : 1;
  return `${value.toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })} ${units[u]}`;
}

/** The next index in a grid of `count` cells laid out in `columns`, for an arrow key, Home or End. */
export function gridMove(index: number, key: string, columns: number, count: number): number {
  if (count <= 0) return 0;
  const cols = Math.max(1, columns);
  switch (key) {
    case "ArrowRight":
      return Math.min(count - 1, index + 1);
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return index + cols < count ? index + cols : index;
    case "ArrowUp":
      return index - cols >= 0 ? index - cols : index;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return index;
  }
}

export type FileNode = {
  id: string;
  name: string;
  kind: "folder" | "file";
  /** Bytes, for files. */
  size?: number;
  /** ISO date of the last change. */
  modified?: string;
  /** Who changed it last. */
  by?: string;
  /** A preview image, for pictures. */
  thumb?: string;
  children?: FileNode[];
};

/** The chain of folders from the root to a node (both included), or [] when it is not in the tree. */
export function pathTo(root: FileNode, id: string): FileNode[] {
  if (root.id === id) return [root];
  for (const child of root.children ?? []) {
    const path = pathTo(child, id);
    if (path.length) return [root, ...path];
  }
  return [];
}

/** The total size of a folder's files, all the way down. */
export function folderSize(node: FileNode): number {
  if (node.kind === "file") return node.size ?? 0;
  return (node.children ?? []).reduce((sum, c) => sum + folderSize(c), 0);
}

/* ------------------------------------------------------------------ activity */

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Events grouped by calendar day, newest first, each group named « Aujourd'hui », « Hier » or its date. */
export function groupByDay<T extends { at: string | number | Date }>(events: T[], now: Date, locale: "fr" | "en" = "fr") {
  const today = startOfDay(now);
  const groups = new Map<number, T[]>();
  for (const e of [...events].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())) {
    const key = startOfDay(new Date(e.at));
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return [...groups.entries()].map(([key, items]) => {
    const diff = Math.round((today - key) / DAY);
    const label =
      diff === 0
        ? locale === "fr"
          ? "Aujourd'hui"
          : "Today"
        : diff === 1
          ? locale === "fr"
            ? "Hier"
            : "Yesterday"
          : new Date(key).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
    return { key, label, items };
  });
}

/* ------------------------------------------------------------------ pipeline */

/**
 * Each stage's share of the bar, in percent, summing to 100: proportional to its count, but a
 * stage that has any is given at least `minShare` so it stays visible and clickable.
 */
export function segmentShares(counts: number[], minShare = 6): number[] {
  const total = counts.reduce((a, b) => a + Math.max(0, b), 0);
  if (total === 0) return counts.map(() => 100 / Math.max(1, counts.length));
  const raw = counts.map((c) => (Math.max(0, c) / total) * 100);
  const small = raw.map((r, i) => counts[i] > 0 && r < minShare);
  const fixed = small.reduce((sum, s) => sum + (s ? minShare : 0), 0);
  const rest = raw.reduce((sum, r, i) => sum + (small[i] ? 0 : r), 0);
  const room = Math.max(0, 100 - fixed);
  return raw.map((r, i) => (small[i] ? minShare : rest > 0 ? (r / rest) * room : 0));
}

/* ------------------------------------------------------------------ org chart */

export type OrgNode = { id: string; name: string; role: string; kind?: string; children?: OrgNode[] };

/** A copy of the tree with `fn` applied to the node `id`. */
export function updateNode(root: OrgNode, id: string, fn: (n: OrgNode) => OrgNode): OrgNode {
  if (root.id === id) return fn(root);
  if (!root.children) return root;
  return { ...root, children: root.children.map((c) => updateNode(c, id, fn)) };
}

/** A copy of the tree with a child added under `parentId`. */
export const addChild = (root: OrgNode, parentId: string, child: OrgNode) => updateNode(root, parentId, (n) => ({ ...n, children: [...(n.children ?? []), child] }));

/** A copy of the tree without the node `id` (its reports move up to its manager); the root stays. */
export function removeNode(root: OrgNode, id: string): OrgNode {
  if (!root.children) return root;
  const kids: OrgNode[] = [];
  for (const c of root.children) {
    if (c.id === id) kids.push(...(c.children ?? []));
    else kids.push(removeNode(c, id));
  }
  return { ...root, children: kids };
}

/** The parent of a node, or undefined for the root or a missing id. */
export function parentOf(root: OrgNode, id: string): OrgNode | undefined {
  for (const c of root.children ?? []) {
    if (c.id === id) return root;
    const p = parentOf(c, id);
    if (p) return p;
  }
  return undefined;
}

/** Every node, depth first. */
export const flattenOrg = (root: OrgNode): OrgNode[] => [root, ...(root.children ?? []).flatMap(flattenOrg)];

/* ------------------------------------------------------------------ ratings */

/** The average (one decimal), the count and how many reviews gave 5, 4, 3, 2 and 1 star. */
export function ratingStats(ratings: number[]) {
  const valid = ratings.map((r) => clamp(Math.round(r), 1, 5));
  const count = valid.length;
  const distribution = [5, 4, 3, 2, 1].map((s) => valid.filter((r) => r === s).length);
  const average = count ? Math.round((valid.reduce((a, b) => a + b, 0) / count) * 10) / 10 : 0;
  return { average, count, distribution };
}

/* ------------------------------------------------------------------ schedule */

export type SeatTone = "open" | "few" | "full";

/** How a session's seats read: open, few left (a fifth or three or fewer), full. */
export function seatTone(left: number, total: number): SeatTone {
  if (left <= 0) return "full";
  if (left <= 3 || left / Math.max(1, total) <= 0.2) return "few";
  return "open";
}

/** The sessions that start within a month (month 0 = January), sorted by date. */
export function sessionsInMonth<T extends { start: string }>(sessions: T[], year: number, month: number): T[] {
  return sessions
    .filter((s) => {
      const d = new Date(s.start);
      return d.getFullYear() === year && d.getMonth() === month;
    })
    .sort((a, b) => a.start.localeCompare(b.start));
}

/* ------------------------------------------------------------------ attendance */

/**
 * How long someone was in a room, from their join/leave intervals (overlaps counted once), and
 * that time as a share of the session.
 */
export function attendance(intervals: { join: number; leave: number }[], session: { start: number; end: number }) {
  const clipped = intervals
    .map((i) => ({ a: Math.max(i.join, session.start), b: Math.min(i.leave, session.end) }))
    .filter((i) => i.b > i.a)
    .sort((x, y) => x.a - y.a);
  let total = 0;
  let cursor = -Infinity;
  for (const { a, b } of clipped) {
    const from = Math.max(a, cursor);
    if (b > from) total += b - from;
    cursor = Math.max(cursor, b);
  }
  const length = Math.max(1, session.end - session.start);
  return { ms: total, share: clamp(total / length, 0, 1), joins: intervals.length };
}
