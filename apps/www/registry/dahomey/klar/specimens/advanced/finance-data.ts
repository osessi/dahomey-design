/**
 * Klar, specimens/advanced/finance-data.ts, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/*
 * Deterministic demo datasets for the finance collection. Every series is
 * generated from seeded() or closed-form functions, tuned to look like the
 * real thing (realistic volatility, spreads, term structures and skews).
 */
import { seeded } from '../../lib/format'
import type { BookLevel } from '../../charts/finance/OrderBookDepth'
import type { Candle } from '../../charts/finance/Candlestick'
import type { EquityPoint } from '../../charts/finance/Drawdown'
import type { Tenor, YieldSeries } from '../../charts/finance/YieldCurve'
import type { TreemapSector } from '../../charts/finance/MarketTreemap'
import type { VolExpiry } from '../../charts/finance/VolSurface'
import { businessDays, gauss } from '../../charts/finance/util'

const r2 = (v: number) => Math.round(v * 100) / 100

/* ------------------------------------------------------------------ */
/*  Candles: a large-cap chip name, 120 sessions to Nov 27, 2026       */
/* ------------------------------------------------------------------ */

export const candles: Candle[] = (() => {
  const rnd = seeded(4127)
  const days = businessDays('2026-06-15', 120)
  // drift regimes: grind up, summer pullback, earnings rally, consolidation
  const mu = (i: number) => (i < 34 ? 0.0034 : i < 58 ? -0.0042 : i < 92 ? 0.0052 : i < 104 ? -0.0012 : 0.0016)
  const sigma = (i: number) => (i < 34 ? 0.017 : i < 58 ? 0.024 : i < 92 ? 0.021 : 0.018)
  let prev = 118.4
  return days.map((t, i) => {
    const s = sigma(i)
    const z = gauss(rnd)
    const earnings = i === 63 ? 0.071 : 0
    const o = prev * Math.exp(0.32 * s * gauss(rnd) + earnings * 0.8)
    const c = prev * Math.exp(mu(i) + s * z + earnings)
    const h = Math.max(o, c) * (1 + Math.abs(gauss(rnd)) * s * 0.42)
    const l = Math.min(o, c) * (1 - Math.abs(gauss(rnd)) * s * 0.42)
    const move = Math.min(2.6, Math.abs(Math.log(c / prev) - earnings) / s)
    const v = 228e6 * (0.72 + 0.3 * move) * Math.exp(0.2 * gauss(rnd)) * (earnings ? 2.1 : 1)
    prev = c
    return { t, o: r2(o), h: r2(h), l: r2(l), c: r2(c), v: Math.round(v) }
  })
})()

/* ------------------------------------------------------------------ */
/*  Order book: ETH-USD on a mid-tier venue, ±1.5% around the mid     */
/* ------------------------------------------------------------------ */

export const book = (() => {
  const rnd = seeded(902)
  const bestBid = 3411.65
  const bestAsk = 3413.25
  const step = 0.5
  const n = 104
  const level = (d: number, side: 'bid' | 'ask') => {
    const base = 3.2 + 14 * Math.pow(d / 52, 1.25) * (side === 'bid' ? 1.12 : 1)
    return base * Math.exp(0.55 * gauss(rnd))
  }
  const walls: Record<string, number> = { '3400.15': 412, '3375.15': 286, '3450.25': 538, '3430.25': 176 }
  const bids: BookLevel[] = []
  const asks: BookLevel[] = []
  for (let k = 0; k < n; k++) {
    const pb = Math.round((bestBid - k * step) * 100) / 100
    const pa = Math.round((bestAsk + k * step) * 100) / 100
    bids.push({ price: pb, size: r2(walls[pb.toFixed(2)] ?? level(k * step, 'bid') + (k === 0 ? 6.4 : 0)) })
    asks.push({ price: pa, size: r2(walls[pa.toFixed(2)] ?? level(k * step, 'ask') + (k === 0 ? 4.1 : 0)) })
  }
  return { bids, asks }
})()

/* ------------------------------------------------------------------ */
/*  Equity: a systematic macro fund vs a 60/40 benchmark, 3 years     */
/* ------------------------------------------------------------------ */

export const equity: EquityPoint[] = (() => {
  const rnd = seeded(944)
  const days = businessDays('2023-11-27', 784)
  let v = 100
  let b = 100
  return days.map((t, i) => {
    const zm = gauss(rnd)
    const zb = 0.4 * zm + Math.sqrt(1 - 0.16) * gauss(rnd)
    // the 2025 stress: a sharp sell-off, a false rally, a slow recovery
    const stress = i >= 318 && i < 392 ? (i < 352 ? -0.0031 : i < 366 ? 0.0012 : -0.0024) : i >= 392 && i < 520 ? 0.0011 : 0
    const muS = 0.00044 + stress
    const muB = 0.00026 + (i >= 330 && i < 380 ? -0.0016 : 0) + (i >= 610 && i < 640 ? -0.0019 : 0)
    v *= Math.exp(muS + 0.0081 * zm)
    b *= Math.exp(muB + 0.0062 * zb)
    return { t, value: r2(v), benchmark: r2(b) }
  })
})()

/* ------------------------------------------------------------------ */
/*  Yield curve: sovereign curve today, 1M and 1Y ago (%)             */
/* ------------------------------------------------------------------ */

export const tenors: Tenor[] = [
  { label: '1M', years: 1 / 12 },
  { label: '3M', years: 0.25 },
  { label: '6M', years: 0.5 },
  { label: '1Y', years: 1 },
  { label: '2Y', years: 2 },
  { label: '3Y', years: 3 },
  { label: '5Y', years: 5 },
  { label: '7Y', years: 7 },
  { label: '10Y', years: 10 },
  { label: '20Y', years: 20 },
  { label: '30Y', years: 30 },
]

export const curves: YieldSeries[] = [
  { label: 'Today', yields: [4.38, 4.33, 4.21, 4.02, 3.86, 3.78, 3.81, 3.92, 4.07, 4.42, 4.48] },
  { label: '1M ago', yields: [4.46, 4.41, 4.3, 4.13, 3.98, 3.89, 3.9, 3.99, 4.12, 4.45, 4.5] },
  { label: '1Y ago', yields: [5.02, 4.98, 4.86, 4.62, 4.38, 4.24, 4.16, 4.19, 4.24, 4.55, 4.46] },
]

/* ------------------------------------------------------------------ */
/*  Market map: a fictional 70-name large-cap index                    */
/* ------------------------------------------------------------------ */

const SECTORS: [string, number, [string, string, number][]][] = [
  ['Technology', 1.12, [
    ['ABOS', 'Abomey Semi', 3.12e12], ['ALLS', 'Allada Systèmes', 2.86e12], ['BOHL', 'Bohicon Logiciels', 2.21e12],
    ['COMS', 'Comè Semi', 6.2e11], ['DASS', 'Dassa Systèmes', 4.1e11], ['DJOL', 'Djougou Logiciels', 2.6e11],
    ['GANS', 'Ganvié Semi', 1.9e11], ['KANS', 'Kandi Systèmes', 1.4e11], ['KETL', 'Kétou Logiciels', 9.8e10],
  ]],
  ['Communication', 0.64, [
    ['LOKS', 'Lokossa Semi', 2.04e12], ['NATS', 'Natitingou Systèmes', 1.46e12], ['OUIL', 'Ouidah Logiciels', 3.1e11],
    ['PARS', 'Parakou Semi', 1.8e11], ['POBS', 'Pobè Systèmes', 9.2e10],
  ]],
  ['Consumer disc.', 0.28, [
    ['SAVL', 'Savalou Logiciels', 1.98e12], ['SAVS', 'Savè Semi', 8.6e11], ['TANS', 'Tanguiéta Systèmes', 3.4e11],
    ['MALL', 'Malanville Logiciels', 1.6e11], ['APLS', 'Aplahoué Semi', 2.1e11], ['COVS', 'Covè Systèmes', 1.1e11],
  ]],
  ['Health care', -0.46, [
    ['ABOI', 'Abomey Industries', 7.4e11], ['ALLB', 'Allada Banque', 5.1e11], ['BOHA', 'Bohicon Assurance', 3.9e11],
    ['COMI', 'Comè Industries', 2.7e11], ['DASB', 'Dassa Banque', 1.5e11], ['DJOA', 'Djougou Assurance', 9.4e10],
  ]],
  ['Financials', 0.22, [
    ['GANI', 'Ganvié Industries', 1.02e12], ['KANB', 'Kandi Banque', 6.8e11], ['KETA', 'Kétou Assurance', 5.6e11],
    ['LOKI', 'Lokossa Industries', 4.9e11], ['NATB', 'Natitingou Banque', 1.9e11], ['OUIA', 'Ouidah Assurance', 1.3e11],
  ]],
  ['Industrials', 0.08, [
    ['PARI', 'Parakou Industries', 2.4e11], ['POBB', 'Pobè Banque', 1.7e11], ['SAVA', 'Savalou Assurance', 1.9e11],
    ['SAVI', 'Savè Industries', 1.4e11], ['TANB', 'Tanguiéta Banque', 9.6e10],
  ]],
  ['Consumer staples', -0.18, [
    ['MALA', 'Malanville Assurance', 4.2e11], ['APLI', 'Aplahoué Industries', 6.9e11], ['COVB', 'Covè Banque', 3.8e11],
    ['ABOT', 'Abomey Transports', 2.8e11],
  ]],
  ['Energy', -1.34, [
    ['ALLT', 'Allada Semi', 4.6e11], ['BOHD', 'Bohicon Distribution', 2.9e11], ['COMT', 'Comè Transports', 1.2e11],
    ['DAST', 'Dassa Semi', 8.1e10],
  ]],
  ['Utilities', -0.62, [
    ['DJOD', 'Djougou Distribution', 1.5e11], ['GANT', 'Ganvié Transports', 9.8e10], ['KANT', 'Kandi Semi', 8.9e10],
  ]],
  ['Real estate', -0.88, [
    ['KETD', 'Kétou Distribution', 1.0e11], ['LOKT', 'Lokossa Transports', 1.1e11], ['NATT', 'Natitingou Semi', 7.6e10],
  ]],
  ['Materials', 0.41, [
    ['OUID', 'Ouidah Distribution', 2.2e11], ['PART', 'Parakou Transports', 8.8e10], ['POBT', 'Pobè Semi', 6.9e10],
  ]],
]

export const marketMap: TreemapSector[] = (() => {
  const rnd = seeded(5150)
  return SECTORS.map(([sector, drift, items]) => ({
    sector,
    items: items.map(([ticker, name, cap], k) => ({
      ticker,
      name,
      cap,
      // big names move with the sector, small ones carry more idiosyncratic risk
      change: r2(drift * (k < 2 ? 1.25 : 0.9) + gauss(rnd) * (0.55 + k * 0.09) + (ticker === 'SAVS' ? -2.4 : ticker === 'ABOI' ? 2.1 : 0)),
    })),
  }))
})()

/* ------------------------------------------------------------------ */
/*  Vol surface: equity index options, spot 5,842.20                  */
/* ------------------------------------------------------------------ */

export const volStrikes = Array.from({ length: 17 }, (_, j) => Math.round((0.8 + j * 0.025) * 1000) / 1000)

export const volExpiries: VolExpiry[] = [
  { label: '1W', days: 7 },
  { label: '2W', days: 14 },
  { label: '1M', days: 30 },
  { label: '2M', days: 61 },
  { label: '3M', days: 91 },
  { label: '6M', days: 182 },
  { label: '9M', days: 273 },
  { label: '1Y', days: 365 },
  { label: '18M', days: 547 },
  { label: '2Y', days: 730 },
]

export const volSpot = 5842.2

export const volGrid: number[][] = (() => {
  const rnd = seeded(31)
  return volExpiries.map(({ days }) => {
    const T = days / 365
    const atm = 15.2 + 2.6 * (1 - Math.exp(-T / 0.6)) + 2.8 * Math.exp(-T / 0.04)
    const A = 22 + 30 * Math.exp(-T / 0.12)
    const B = 20 + 60 * Math.exp(-T / 0.3)
    return volStrikes.map((k) => {
      const x = Math.log(k)
      return r2(atm - A * x + B * x * x + (rnd() - 0.5) * 0.24)
    })
  })
})()

/* ------------------------------------------------------------------ */
/*  Cross-asset correlations, 1Y daily returns (factor model)          */
/* ------------------------------------------------------------------ */

export const corrAssets = [
  { id: 'NOVA', name: 'Nova index' },
  { id: 'BUND', name: 'German 10Y Bund' },
  { id: 'USD', name: 'US dollar index' },
  { id: 'EMEQ', name: 'Emerging market equities' },
  { id: 'ORBA', name: 'Orba index' },
  { id: 'GOLD', name: 'Gold' },
  { id: 'TECH', name: 'US technology' },
  { id: 'JPEQ', name: 'Japan equities' },
  { id: 'USLC', name: 'US large caps' },
  { id: 'EUEQ', name: 'Euro area equities' },
  { id: 'UST', name: 'US 10Y Treasury' },
  { id: 'OIL', name: 'WTI crude' },
]

/* loadings on: equity, duration, dollar, commodity, crypto, europe, asia */
const LOAD: number[][] = [
  [0.36, 0, -0.1, 0, 0.84, 0, 0],
  [-0.16, 0.86, 0, -0.05, 0, 0.22, 0],
  [-0.22, 0.05, 0.92, -0.12, 0, 0, 0],
  [0.62, 0.05, -0.42, 0.12, 0.05, 0, 0.46],
  [0.4, 0, -0.08, 0, 0.8, 0, 0],
  [0.06, 0.34, -0.52, 0.36, 0.08, 0, 0],
  [0.9, 0.14, 0, 0, 0.12, 0, 0],
  [0.58, 0, 0.16, 0, 0, 0, 0.5],
  [0.96, 0.06, 0, 0, 0.05, 0, 0],
  [0.7, 0, -0.06, 0.05, 0, 0.56, 0.08],
  [-0.2, 0.93, 0.04, -0.08, 0, 0.1, 0],
  [0.28, -0.12, -0.16, 0.78, 0, 0, 0.06],
]

export const corrMatrix: number[][] = (() => {
  const n = LOAD.length
  const cov = LOAD.map((a, i) =>
    LOAD.map((b, j) => {
      const s = a.reduce((acc, v, k) => acc + v * b[k], 0)
      return i === j ? Math.max(s, 0) + 0.12 : s
    }),
  )
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : r2(cov[i][j] / Math.sqrt(cov[i][i] * cov[j][j])))),
  )
})()
