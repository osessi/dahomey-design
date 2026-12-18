/**
 * Composition Chart, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const compositionChartMessages = {
  label: "Composition over time",
  empty: "No composition data",
  noData: "No data",
  inspect: "Inspect period",
  highlight: "Highlight {name}",
  missingValue: "Missing value",
  incomplete: "No complete data for this period.",
};

export type CompositionChartMessages = typeof compositionChartMessages;
