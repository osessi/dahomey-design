/**
 * Treemap, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const treemapMessages = {
  label: "Treemap",
  tableCaption: "{label} data",
  item: "Item",
  value: "Value",
  share: "Share of total",
  details: "Details",
  legend: "Treemap legend",
  tiles: "Treemap tiles",
  ofTotal: "{share}% of total",
  noPositive: "No positive values",
  empty: "No treemap data",
};

export type TreemapMessages = typeof treemapMessages;
