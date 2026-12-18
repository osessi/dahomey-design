/**
 * Klar, specimens/meta.ts, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import type { DataTableColumn } from '../charts/a11y'

/* The types of Klar's chart atlas (src/pages/charts/meta.ts) the scenes use. */
export type ChartTable = () => { columns: DataTableColumn[]; rows: Record<string, unknown>[] }
export type ChartMeta = { id: string; [key: string]: unknown }
export type ChartEntry = ChartMeta & { render: () => ReactNode; table?: ChartTable }
