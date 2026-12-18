/**
 * Klar, specimens/scenes/halo.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { SpendSankey } from '../../dashboards/halo/SpendSankey'
import { RoasBubbles } from '../../dashboards/halo/RoasBubbles'
import { FlightTimeline } from '../../dashboards/halo/FlightTimeline'
import { RevenueSpend } from '../../dashboards/halo/RevenueSpend'

export const SpecSpendSankey = SpendSankey

export const SpecRoasBubbles = RoasBubbles

export const SpecFlightTimeline = FlightTimeline

export const SpecRevenueSpend = RevenueSpend

/** Atlas id → specimen, for everything this module draws. */
export const renders: Record<string, () => ReactNode> = {
  'spend-sankey': SpecSpendSankey,
  'revenue-spend': SpecRevenueSpend,
  'flight-timeline': SpecFlightTimeline,
  'roas-bubbles': SpecRoasBubbles,
}
