/*
 * A money field. It holds an integer of minor units (cents, francs), never a float. While it
 * has focus it shows the plain number as typed; on blur it reads what was typed (« 1 234,56 »,
 * « 1,234.56 », « 12.5 ») and shows it grouped for the language. The currency sits where the
 * language writes it (« € » after in French, « $ » before in English) and can be a menu.
 * Arrows step by one unit (Shift: ten); min and max are checked and said.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { amountToInput, currencyAffix, currencyExponent, formatMoney, parseAmount, type WorkLocale } from "@/components/dahomey/work/work-core";
import { FIELD, Icon, PickMenu, useControllableState } from "@/components/dahomey/work/work-ui";

export type CurrencyInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step" | "size"> & {
  /** Minor units (12345 is 123,45 € in EUR); null when empty. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  currency?: string;
  /** Offer these currencies in a menu next to the amount. */
  currencies?: string[];
  onCurrencyChange?: (currency: string) => void;
  locale?: WorkLocale;
  /** Bounds in minor units. */
  min?: number;
  max?: number;
  /** Arrow step in minor units (one major unit by default). */
  step?: number;
  /** A borderless look, for a field set inside a document. */
  variant?: "field" | "inline";
  /** Hide the currency symbol (the column says it). */
  hideCurrency?: boolean;
  /** Message for a value out of bounds. */
  rangeMessage?: (min: string | null, max: string | null) => string;
  className?: string;
  inputClassName?: string;
};

const RANGE = {
  fr: (min: string | null, max: string | null) => (min && max ? `Entre ${min} et ${max}.` : min ? `Au moins ${min}.` : `Au plus ${max}.`),
  en: (min: string | null, max: string | null) => (min && max ? `Between ${min} and ${max}.` : min ? `At least ${min}.` : `At most ${max}.`),
};

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(function CurrencyInput(
  {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    currency = "EUR",
    currencies,
    onCurrencyChange,
    locale = "fr",
    min,
    max,
    step,
    variant = "field",
    hideCurrency = false,
    rangeMessage,
    className,
    inputClassName,
    name,
    id: idProp,
    disabled,
    onBlur,
    onFocus,
    onKeyDown,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const [value, setValue] = useControllableState<number | null>(valueProp, defaultValue, onValueChange);
  const exponent = currencyExponent(currency);
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState(() => amountToInput(value, exponent, locale));
  const autoId = React.useId();
  const id = idProp ?? autoId;
  const display = value === null ? "" : formatMoney(value, currency, { locale, currencyDisplay: "none" });
  const outOfRange = value !== null && ((min !== undefined && value < min) || (max !== undefined && value > max));
  const affix = currencyAffix(currency, locale);
  const unit = step ?? 10 ** exponent;

  const commit = (text: string) => {
    const parsed = parseAmount(text, exponent);
    setValue(parsed);
    return parsed;
  };

  const message = outOfRange
    ? (rangeMessage ?? RANGE[locale])(min === undefined ? null : formatMoney(min, currency, { locale }), max === undefined ? null : formatMoney(max, currency, { locale }))
    : null;

  const symbol = hideCurrency ? null : currencies && currencies.length > 1 ? (
    <PickMenu
      value={currency}
      options={currencies.map((c) => ({ value: c, label: c, hint: currencyAffix(c, locale).symbol }))}
      onValueChange={(c) => onCurrencyChange?.(c)}
      label={locale === "fr" ? `Devise : ${currency}` : `Currency: ${currency}`}
      align="end"
      disabled={disabled}
      triggerClassName="inline-flex h-7 items-center gap-1 rounded-[5px] px-1.5 text-[12px] font-medium text-muted-foreground hover:bg-surface-3 hover:text-foreground"
    >
      {affix.symbol}
      <Icon.chevronDown className="size-3" />
    </PickMenu>
  ) : (
    <span aria-hidden="true" className="pointer-events-none text-[13px] text-muted-foreground select-none">
      {affix.symbol}
    </span>
  );
  const prefix = symbol && affix.position === "prefix" && !(currencies && currencies.length > 1);

  return (
    <div className={cn("grid min-w-0 gap-1", className)}>
      <div
        className={cn(
          "relative flex items-center",
          variant === "field" ? cn(FIELD, "gap-1.5 pr-1.5 has-[input:focus-visible]:bg-input has-[input:focus-visible]:inset-ring-1 has-[input:focus-visible]:inset-ring-ring") : "gap-1",
          variant === "field" && outOfRange && "inset-ring-1 inset-ring-destructive",
          variant === "field" && !symbol && "pr-3",
        )}
      >
        {prefix && symbol}
        <input
          {...rest}
          ref={ref}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          aria-invalid={outOfRange || undefined}
          aria-describedby={cn(describedBy, message && `${id}-range`) || undefined}
          value={focused ? draft : display}
          onFocus={(e) => {
            setDraft(amountToInput(value, exponent, locale));
            setFocused(true);
            onFocus?.(e);
            const el = e.currentTarget;
            const start = amountToInput(value, exponent, locale);
            // Select after the click has placed the caret, unless typing has already begun.
            requestAnimationFrame(() => {
              if (document.activeElement === el && el.value === start) el.select();
            });
          }}
          onChange={(e) => {
            const text = e.target.value.replace(/[^\d.,\s\u00a0\u202f'()+\-−]/g, "");
            setDraft(text);
            const parsed = parseAmount(text, exponent);
            if (parsed !== null || text.trim() === "") setValue(parsed);
          }}
          onBlur={(e) => {
            setFocused(false);
            commit(draft);
            onBlur?.(e);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const base = parseAmount(draft, exponent) ?? value ?? 0;
              let next = base + (e.key === "ArrowUp" ? 1 : -1) * unit * (e.shiftKey ? 10 : 1);
              if (min !== undefined) next = Math.max(min, next);
              if (max !== undefined) next = Math.min(max, next);
              setValue(next);
              setDraft(amountToInput(next, exponent, locale));
            } else if (e.key === "Enter") {
              const parsed = commit(draft);
              setDraft(amountToInput(parsed, exponent, locale));
            } else if (e.key === "Escape" && focused) {
              setDraft(amountToInput(value, exponent, locale));
            }
          }}
          className={cn(
            "h-full w-0 min-w-0 flex-1 bg-transparent text-right tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
            variant === "inline" && "rounded-[6px] px-1.5 py-1 transition-[background-color,box-shadow] duration-150 hover:bg-surface-2/70 focus-visible:bg-surface-2 focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none",
            inputClassName,
          )}
        />
        {!prefix && symbol}
        {name && <input type="hidden" name={name} value={value ?? ""} />}
      </div>
      {message && (
        <p id={`${id}-range`} className="text-[12px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
          {message}
        </p>
      )}
    </div>
  );
});
