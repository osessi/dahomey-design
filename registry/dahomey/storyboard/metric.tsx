'use client';

/**
 * Indicateur encré à trame, from Storyboard (https://frame12.dev).
 * Copyright (c) 2026 Laqwan Brodie. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { type MotionMode, useCountUp } from './hooks/use-on-twos';

export const fmtPct = (v: number): string => (Math.abs(v) * 100).toFixed(1) + '%';
export const fmtPPAbs = (v: number): string => Math.abs(v).toFixed(2) + ' pp';
export const fmtMoney = (v: number): string => '$' + Math.round(v).toLocaleString('en-US');

export interface DeltaProps {
  value: number;
  kind?: 'pct' | 'pp';
  comparisonLabel?: string;
  range?: number | string;
}

export function Delta({ value, kind = 'pct', comparisonLabel, range }: DeltaProps) {
  const flat = kind === 'pp' ? Math.abs(value) < 0.005 : Math.abs(value) < 0.0005;
  const up = value > 0;
  const text = flat
    ? kind === 'pp'
      ? '0.00 pp change'
      : '0.0% change'
    : kind === 'pp'
      ? fmtPPAbs(value)
      : fmtPct(value);
  const dir = flat ? 'flat' : up ? 'up' : 'down';
  const sym = flat ? '=' : up ? '▲' : '▼';
  const refLabel = comparisonLabel ?? (range != null ? `vs prior ${range} days` : undefined);

  return (
    <p className={`stb-delta ${dir}`}>
      <span className="stb-delta-sym" aria-hidden="true">
        {sym}
      </span>
      <span className="stb-sr-only">{flat ? '' : up ? 'Up ' : 'Down '}</span>
      {text}
      {refLabel && <span className="stb-delta-ref"> {refLabel}</span>}
    </p>
  );
}

export type MetricHeadingLevel = 'h2' | 'h3' | 'h4' | 'div' | 'p';
export type MetricVariant = 'expressive' | 'quiet';

export interface MetricProps {
  label: string;
  value: number;
  format?: (value: number) => string;
  delta?: number;
  deltaKind?: 'pct' | 'pp';
  comparisonLabel?: string;
  range?: number | string;
  note?: string;
  big?: boolean;
  variant?: MetricVariant;
  motion?: MotionMode;
  spark?: React.ReactNode;
  headingLevel?: MetricHeadingLevel;
  className?: string;
}

export function Metric({
  label,
  value,
  format = fmtMoney,
  delta,
  deltaKind = 'pct',
  comparisonLabel,
  range,
  note,
  big = false,
  variant = 'expressive',
  motion,
  spark,
  headingLevel: HeadingTag = 'h2',
  className = '',
}: MetricProps) {
  const effectiveMotion: MotionMode = motion ?? (variant === 'quiet' ? 'cut' : 'stepped');
  const shown = useCountUp(value, effectiveMotion);
  const variantClass = variant === 'quiet' ? ' stb-metric-quiet' : '';
  const finalText = format(value);
  const shownText = format(shown);
  // Hero values size themselves to their column from the glyph count. Counting up, the settled
  // value is the longest string, so the size holds still; counting down (e.g. to 0) the frame in
  // flight can be longer, so it wins until the animation settles and the value never overflows.
  const heroStyle = big
    ? ({
        '--stb-m-chars': Math.max(finalText.length, shownText.length, 4),
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={`stb-metric${big ? ' big' : ''}${variantClass}${className ? ` ${className}` : ''}`}
      data-variant={variant === 'quiet' ? 'quiet' : undefined}
      style={heroStyle}
    >
      <HeadingTag className="stb-m-label">{label}</HeadingTag>
      <p className="stb-m-value" aria-live="polite">
        <span className="stb-sr-only">{finalText}</span>
        <span aria-hidden="true">{shownText}</span>
      </p>
      {delta != null && (
        <Delta value={delta} kind={deltaKind} comparisonLabel={comparisonLabel} range={range} />
      )}
      {note && <p className="stb-m-note">{note}</p>}
      {spark}
    </div>
  );
}
