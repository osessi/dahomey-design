/*
 * An amount of money, exact to the minor unit. Given in minor units (cents, francs), formatted
 * for the language with the currency where it belongs. When the value changes, the digits roll
 * to the new figure (NumberFlow); under prefers-reduced-motion they simply change. A signed
 * tone colours money in and money out, mixed with the text colour so it keeps its contrast.
 */
"use client";

import NumberFlow, { useIsSupported } from "@number-flow/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { currencyExponent, formatMoney, minorToDecimal, type WorkLocale } from "@/components/dahomey/work/work-core";

export type AmountProps = {
  /** The amount in minor units: 123456 is 1 234,56 € in EUR, 123 456 F in XOF. */
  value: number;
  currency?: string;
  locale?: WorkLocale;
  /** Roll the digits when the value changes. */
  animate?: boolean;
  /** "auto": minus only; "always": + and −; "never": no sign. */
  sign?: "auto" | "always" | "never";
  /** "signed": money in reads in --brand-3, money out in --destructive. */
  tone?: "none" | "signed";
  /** 12,3 k€ instead of 12 345,67 €. */
  compact?: boolean;
  /** Hide the currency symbol (for a column whose header names it). */
  hideCurrency?: boolean;
  className?: string;
};

const LOCALES = { fr: "fr-FR", en: "en-US" } as const;

export function Amount({ value, currency = "EUR", locale = "fr", animate = true, sign = "auto", tone = "none", compact = false, hideCurrency = false, className }: AmountProps) {
  const exponent = currencyExponent(currency);
  const minor = Math.trunc(Number.isFinite(value) ? value : 0);
  const color = tone === "signed" && minor !== 0 ? `color-mix(in oklab, ${minor > 0 ? "var(--brand-3)" : "var(--destructive)"}, var(--foreground) 28%)` : undefined;
  const classes = cn("tabular-nums whitespace-nowrap", className);
  // Static text on the server and where the element cannot animate; the rolling digits after.
  const supported = useIsSupported();

  if (!animate || !supported) {
    return (
      <span className={classes} style={color ? { color } : undefined}>
        {formatMoney(minor, currency, { locale, sign, compact, currencyDisplay: hideCurrency ? "none" : "symbol" })}
      </span>
    );
  }

  const format: Intl.NumberFormatOptions = {
    ...(hideCurrency ? {} : { style: "currency" as const, currency }),
    minimumFractionDigits: compact ? 0 : exponent,
    maximumFractionDigits: compact ? 1 : exponent,
    signDisplay: sign === "always" ? "exceptZero" : sign === "never" ? "never" : "auto",
    ...(compact ? { notation: "compact" as const } : {}),
  };
  return (
    <NumberFlow
      // The exact decimal string: no cent is lost on the way to the screen.
      value={minorToDecimal(minor, exponent) as unknown as number}
      locales={LOCALES[locale]}
      format={format as React.ComponentProps<typeof NumberFlow>["format"]}
      respectMotionPreference
      className={classes}
      style={color ? { color } : undefined}
    />
  );
}
