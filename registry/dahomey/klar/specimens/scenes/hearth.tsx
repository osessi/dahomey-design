/**
 * Klar, specimens/scenes/hearth.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { CashflowCalendar } from '../../dashboards/hearth/CashflowCalendar'
import { SpendRings } from '../../dashboards/hearth/SpendRings'
import { SavingsProjection } from '../../dashboards/hearth/Projection'

export const SpecCashflowCalendar = CashflowCalendar

export const SpecSpendRings = SpendRings

export const SpecSavingsProjection = SavingsProjection

/** Atlas id → specimen, for everything this module draws. */
export const renders: Record<string, () => ReactNode> = {
  'savings-projection': SpecSavingsProjection,
  'cashflow-calendar': SpecCashflowCalendar,
  'spend-rings': SpecSpendRings,
}
