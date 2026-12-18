/**
 * Price Target Fan, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const priceTargetFanMessages = {
  label: "Price target · 12 months",
  chart: "{label}: mean {mean}, now {current}",
  target: "{key} target",
  targetButton: "{key} target {price}, {analysts} analysts",
  history: "Price history",
  price: "Price",
  analysts: "Analysts",
  vsNow: "vs now",
  now: "Now",
  horizon: "Target",
};

export type PriceTargetFanMessages = typeof priceTargetFanMessages;
