/**
 * Klar, specimens/scenes/lumen.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { HexFunnel } from '../../dashboards/lumen/HexFunnel'
import { LeadSources } from '../../dashboards/lumen/LeadSources'
import { ConversionCard } from '../../dashboards/lumen/panels'
import { Frame } from './shared'

export function SpecHexFunnel() {
  return (
    <Frame center>
      <HexFunnel />
    </Frame>
  )
}

export const SpecLeadSources = LeadSources

export const SpecConversion = ConversionCard

/** Atlas id → specimen, for everything this module draws. */
export const renders: Record<string, () => ReactNode> = {
  'hex-funnel': SpecHexFunnel,
  'lead-sources': SpecLeadSources,
  'conversion-columns': SpecConversion,
}
