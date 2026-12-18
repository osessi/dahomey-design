/**
 * Klar, specimens/scenes/atrium.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { OrgSunburst } from '../../dashboards/atrium/OrgSunburst'
import { HiringPipeline } from '../../dashboards/atrium/HiringPipeline'
import { TenureRidgeline } from '../../dashboards/atrium/TenureRidgeline'
import { HeadcountFlow } from '../../dashboards/atrium/HeadcountFlow'

export const SpecOrgSunburst = OrgSunburst

export const SpecHiringPipeline = HiringPipeline

export const SpecTenureRidgeline = TenureRidgeline

export const SpecHeadcountFlow = HeadcountFlow

/** Atlas id → specimen, for everything this module draws. */
export const renders: Record<string, () => ReactNode> = {
  'hiring-pipeline': SpecHiringPipeline,
  'headcount-flow': SpecHeadcountFlow,
  'tenure-ridgeline': SpecTenureRidgeline,
  'org-sunburst': SpecOrgSunburst,
}
