/*
 * The pricing estimator's arithmetic, apart from the screen. A team of units (agents, seats,
 * machines…) is sized from the share of a market to reach over a horizon, divided by what one
 * unit handles in a month. Nothing else is assumed: no conversion rate, no hidden discount.
 */

export type EstimatorConfig = {
  /** What is priced, singular and plural: « agent », « agents ». */
  unit: { singular: string; plural: string };
  /** What one unit handles in a month. */
  capacityPerMonth: number;
  /** Price of one unit, per month, billed monthly. */
  monthly: number;
  /** Price of one unit for a year billed yearly; leave out when there is no yearly plan. */
  annual?: number;
  /** ISO 4217 code, « EUR ». */
  currency: string;
  /** Locale of every number. Default fr-FR. */
  locale?: string;
};

export type Estimate = {
  perMonth: number;
  units: number;
  monthlyCost: number;
  /** Twelve monthly payments. */
  yearlyCost: number;
  /** The same team billed yearly and what it saves; null without a yearly plan, or when it saves nothing. */
  annualCost: number | null;
  annualSaving: number | null;
};

/** The market slider runs on a logarithmic scale: 0 to STEPS between `min` and `max`. */
export const STEPS = 1000;

/** A size rounded the way a person says it: two significant digits, three from 100 000. */
export function roundSize(value: number): number {
  if (value <= 0) return 0;
  const digits = value >= 100_000 ? 3 : 2;
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - digits + 1);
  return Math.round(value / magnitude) * magnitude;
}

export function sizeFromPosition(position: number, min: number, max: number): number {
  const t = Math.min(Math.max(position, 0), STEPS) / STEPS;
  return Math.min(Math.max(roundSize(min * (max / min) ** t), min), max);
}

export function positionFromSize(size: number, min: number, max: number): number {
  const clamped = Math.min(Math.max(size, min), max);
  return Math.round((Math.log(clamped / min) / Math.log(max / min)) * STEPS);
}

export function estimate(config: EstimatorConfig, market: number, sharePercent: number, months: number): Estimate {
  const reached = (Math.max(market, 0) * Math.min(Math.max(sharePercent, 0), 100)) / 100;
  const perMonth = Math.ceil(reached / Math.max(months, 1));
  const units = Math.max(1, Math.ceil(perMonth / Math.max(config.capacityPerMonth, 1)));
  const yearlyCost = units * config.monthly * 12;
  const annualCost = config.annual === undefined ? null : units * config.annual;
  const saving = annualCost === null ? null : yearlyCost - annualCost;
  return {
    perMonth,
    units,
    monthlyCost: units * config.monthly,
    yearlyCost,
    annualCost: saving !== null && saving > 0 ? annualCost : null,
    annualSaving: saving !== null && saving > 0 ? saving : null,
  };
}

export type Comparison = { people: number; cost: number; saving: number; percent: number };

/** The same monthly volume done by people: how many, what it costs, what the difference saves. */
export function compare(perMonth: number, unitsCost: number, personCapacity: number, personCost: number): Comparison {
  const people = Math.max(1, Math.ceil(perMonth / Math.max(personCapacity, 1)));
  const cost = people * Math.max(personCost, 0);
  const saving = cost - unitsCost;
  return { people, cost, saving, percent: cost > 0 && saving > 0 ? Math.floor((saving / cost) * 100) : 0 };
}
