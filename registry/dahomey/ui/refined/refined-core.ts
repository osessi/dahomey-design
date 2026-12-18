/*
 * Pure helpers shared by the showcase and navigation items: no React, no DOM, so every rule the
 * components follow (which edge a pointer came from, how many trial days remain, where a deal
 * sits after n moves…) is tested on its own.
 */

/** Keeps a number between two bounds. */
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The next index in a ring of `count` items, either way. */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

/** Which edge of a band a pointer at `y` (from the band's top) is closest to. */
export function closestEdge(y: number, height: number): "top" | "bottom" {
  return y < height / 2 ? "top" : "bottom";
}

/** How far a scroller is through its content, 0..1 (0 when nothing scrolls). */
export function scrollRatio(scrollTop: number, scrollHeight: number, clientHeight: number): number {
  const room = scrollHeight - clientHeight;
  if (room <= 0) return 0;
  return clamp(scrollTop / room, 0, 1);
}

const DAY = 86_400_000;

export type TrialTone = "calm" | "soon" | "urgent" | "over";

/**
 * Where a trial stands: whole days left (a started day counts), the share already used and a
 * tone that tightens as the end nears: calm, then soon (a week or less), urgent (three days or
 * less), over.
 */
export function trialState(end: Date | string | number, now: Date | number, totalDays: number) {
  const endAt = new Date(end).getTime();
  const nowAt = new Date(now).getTime();
  const daysLeft = Math.max(0, Math.ceil((endAt - nowAt) / DAY));
  const total = Math.max(1, Math.round(totalDays));
  const used = clamp((total - Math.min(daysLeft, total)) / total, 0, 1);
  const tone: TrialTone = daysLeft === 0 ? "over" : daysLeft <= 3 ? "urgent" : daysLeft <= 7 ? "soon" : "calm";
  return { daysLeft, expired: daysLeft === 0, used, tone, total };
}

/** A duration as a clock: 04:12, or 1:04:12 past the hour. */
export function formatElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}

/** A duration said in words, for assistive tech: « 4 min 12 s » (the same units in French and English). */
export function spokenElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h ? `${h} h` : "", m ? `${m} min` : "", `${s % 60} s`].filter(Boolean).join(" ");
}

/**
 * Positions of `count` points spread evenly on a circle, the first at 12 o'clock, turning
 * clockwise: x and y in percent of the box (50/50 is the centre), for a radius in percent.
 */
export function orbitPoints(count: number, radius = 42, offsetDeg = 0): { x: number; y: number; angle: number }[] {
  return Array.from({ length: Math.max(0, count) }, (_, i) => {
    const angle = offsetDeg + (360 / count) * i;
    const rad = ((angle - 90) * Math.PI) / 180;
    const round = (n: number) => Math.round(n * 1000) / 1000;
    return { x: round(50 + radius * Math.cos(rad)), y: round(50 + radius * Math.sin(rad)), angle };
  });
}

/**
 * The text that runs round a seal: the phrase repeated with a separator until it fills the ring
 * (at least `min` characters), so short and long phrases both close the circle.
 */
export function ringText(phrase: string, min = 44, separator = " · "): string {
  const unit = `${phrase.trim()}${separator}`;
  if (!phrase.trim()) return "";
  return unit.repeat(Math.max(1, Math.ceil(min / unit.length)));
}

/* ------------------------------------------------------------- mockups */

export type PipelineDeal = { id: string; name: string; amount: number; stage: string };
export type PipelineMove = { id: string; to: string };

/** The deals after the first `step` moves of a script; the script loops, starting over from `deals`. */
export function pipelineAt(deals: PipelineDeal[], moves: PipelineMove[], step: number): PipelineDeal[] {
  const n = moves.length ? wrapIndex(step, moves.length + 1) : 0;
  const out = deals.map((d) => ({ ...d }));
  for (const move of moves.slice(0, n)) {
    const i = out.findIndex((d) => d.id === move.id);
    if (i < 0) continue;
    const [deal] = out.splice(i, 1);
    // A moved deal lands on top of its new column.
    out.unshift({ ...deal, stage: move.to });
  }
  return out;
}

/** The sum of the deals in each stage, in minor units. */
export function stageTotals(deals: PipelineDeal[], stages: string[]): Record<string, number> {
  const totals = Object.fromEntries(stages.map((s) => [s, 0])) as Record<string, number>;
  for (const d of deals) if (d.stage in totals) totals[d.stage] += d.amount;
  return totals;
}

export type InvoiceLine = { label: string; quantity: number; unit: number };
export type InvoicePhase = "drafting" | "sent" | "paid";

/**
 * The invoice mockup's script: lines arrive one per step, then the invoice is sent, then paid,
 * then a pause before it starts again. Returns how many lines show and the phase.
 */
export function invoiceAt(lineCount: number, step: number): { lines: number; phase: InvoicePhase } {
  const cycle = lineCount + 3;
  const t = wrapIndex(step, cycle);
  if (t < lineCount) return { lines: t + 1, phase: "drafting" };
  if (t === lineCount) return { lines: lineCount, phase: "sent" };
  return { lines: lineCount, phase: "paid" };
}

/** The total of the first `count` lines, in minor units. */
export const linesTotal = (lines: InvoiceLine[], count = lines.length) =>
  lines.slice(0, count).reduce((sum, l) => sum + Math.round(l.quantity * l.unit), 0);

/** The workflow mockup's script: the node at work for a step; one step past the last node is the rest. */
export function workflowAt(nodeCount: number, step: number): { active: number; done: number } {
  const t = wrapIndex(step, nodeCount + 1);
  return t === nodeCount ? { active: -1, done: nodeCount } : { active: t, done: t };
}

/** Money for the mockups: integer minor units, written for the locale. */
export function formatMoney(minor: number, currency = "EUR", locale = "fr-FR"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: minor % 100 === 0 ? 0 : 2 }).format(minor / 100);
}
