"use client";

/**
 * Flip Price Cards, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type FlipCardsTheme = "dark" | "light";

export interface FlipPlan {
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  features: string[];
  cta?: string;
  featured?: boolean;
}

export interface FlipPriceCardsProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title" | "onSelect"
> {
  theme?: FlipCardsTheme;
  title?: string;
  plans?: FlipPlan[];
  currency?: string;
  /** Height of each card, in px. */
  cardHeight?: number;
  /** Flip on hover with a mouse; a click or tap always flips. */
  flipOnHover?: boolean;
  onSelect?: (plan: FlipPlan, yearly: boolean) => void;
}

const PALETTES = {
  dark: {
    face: "var(--surface-1)",
    back: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 56%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 36%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    featured: "color-mix(in srgb, var(--brand-3) 18%, var(--surface-1))",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
  },
  light: {
    face: "var(--surface-1)",
    back: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 58%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    featured: "color-mix(in srgb, var(--brand-3) 18%, var(--surface-1))",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
  },
};

const DEFAULT_PLANS: FlipPlan[] = [
  {
    name: "Starter",
    tagline: "For side projects",
    monthly: 12,
    yearly: 9,
    features: [
      "3 projects",
      "10 GB storage",
      "Community support",
      "Basic analytics",
    ],
    cta: "Start free trial",
  },
  {
    name: "Studio",
    tagline: "For growing teams",
    monthly: 39,
    yearly: 31,
    features: [
      "Unlimited projects",
      "200 GB storage",
      "Priority support",
      "Advanced analytics",
      "Custom domains",
    ],
    cta: "Start free trial",
    featured: true,
  },
  {
    name: "Scale",
    tagline: "For whole companies",
    monthly: 99,
    yearly: 79,
    features: [
      "Everything in Studio",
      "2 TB storage",
      "SSO and audit log",
      "Dedicated manager",
    ],
    cta: "Talk to sales",
  },
];

function FlipIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 6M13.5 2.5V6H10M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10M2.5 13.5V10H6" />
    </svg>
  );
}

function Card({
  plan,
  yearly,
  currency,
  height,
  flipOnHover,
  pal,
  onSelect,
}: {
  plan: FlipPlan;
  yearly: boolean;
  currency: string;
  height: number;
  flipOnHover: boolean;
  pal: (typeof PALETTES)["dark"];
  onSelect?: FlipPriceCardsProps["onSelect"];
}) {
  const [pinned, setPinned] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const flipped = pinned || (flipOnHover && hover);
  const price = yearly ? plan.yearly : plan.monthly;
  // backface-visibility hides the far side where 3D works; the opacity swap at mid-turn covers engines where it doesn't.
  const faceClass =
    "absolute inset-0 flex flex-col rounded-xl p-6 [-webkit-backface-visibility:hidden] [backface-visibility:hidden] transition-opacity delay-150 duration-0 motion-reduce:delay-0";

  return (
    <div
      className="[perspective:1400px]"
      style={{ height }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      <div
        className="relative size-full [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.3,1.25,0.4,1)]"
        style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        <div
          className={faceClass}
          inert={flipped}
          style={{
            opacity: flipped ? 0 : 1,
            background: plan.featured ? pal.featured : pal.face,
            boxShadow: `inset 0 0 0 1px ${plan.featured ? pal.accent : pal.border}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 text-[15px] font-semibold">{plan.name}</p>
            {plan.featured && (
              <span
                className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                style={{ background: pal.accent, color: pal.accentText }}
              >
                Popular
              </span>
            )}
          </div>
          <p className="m-0 mt-1 text-[12.5px]" style={{ color: pal.sub }}>
            {plan.tagline}
          </p>
          <p className="m-0 mt-auto flex items-baseline gap-1">
            <span className="text-[56px] leading-none font-semibold tracking-[-0.045em] tabular-nums">
              {currency}
              {price}
            </span>
            <span className="text-[13px]" style={{ color: pal.sub }}>
              / mo
            </span>
          </p>
          <p
            className="m-0 mt-1.5 min-h-[18px] text-[12px]"
            style={{ color: pal.faint }}
          >
            {yearly
              ? `${currency}${plan.yearly * 12} billed yearly`
              : "Billed monthly"}
          </p>
          <button
            type="button"
            onClick={() => setPinned(true)}
            className="mt-auto flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
            style={{ background: pal.chip }}
          >
            <FlipIcon />
            What&apos;s included
          </button>
        </div>
        <div
          className={faceClass}
          inert={!flipped}
          style={{
            opacity: flipped ? 1 : 0,
            background: pal.back,
            boxShadow: `inset 0 0 0 1px ${pal.border}`,
            transform: "rotateY(180deg)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 text-[15px] font-semibold">{plan.name}</p>
            <button
              type="button"
              aria-label={`Back to ${plan.name} price`}
              onClick={() => {
                setPinned(false);
                setHover(false);
              }}
              className="grid size-7 cursor-pointer place-items-center rounded-lg"
              style={{ background: pal.chip, color: pal.sub }}
            >
              <FlipIcon />
            </button>
          </div>
          <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0 text-[13.5px]">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke={pal.accent}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="mt-[2px] shrink-0"
                >
                  <path d="M3.2 8.4 6.5 11.6 12.8 4.6" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onSelect?.(plan, yearly)}
            className="mt-auto cursor-pointer rounded-xl py-2.5 text-[13px] font-semibold transition-opacity hover:opacity-90"
            style={{ background: pal.btn, color: pal.btnText }}
          >
            {plan.cta ?? "Choose plan"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FlipPriceCards({
  theme: themeProp,
  title = "Simple plans, nothing hidden",
  plans = DEFAULT_PLANS,
  currency = "$",
  cardHeight = 340,
  flipOnHover = true,
  onSelect,
  className,
  style,
  ...props
}: FlipPriceCardsProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const [yearly, setYearly] = React.useState(true);
  const best = Math.max(
    ...plans.map((p) => Math.round((1 - p.yearly / p.monthly) * 100)),
  );

  return (
    <div
      className={cn("@container w-full", className)}
      style={{
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="m-0 text-[22px] font-semibold tracking-[-0.02em]">
          {title}
        </h3>
        <div
          role="radiogroup"
          aria-label="Billing"
          className="flex rounded-full p-0.5 text-[12px] font-medium"
          style={{ background: pal.chip }}
        >
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              role="radio"
              aria-checked={yearly === y}
              onClick={() => setYearly(y)}
              className="cursor-pointer rounded-full px-3 py-1 transition-colors"
              style={{
                background: yearly === y ? pal.face : "transparent",
                color: yearly === y ? pal.text : pal.sub,
                boxShadow: yearly === y ? "0 1px 2px color-mix(in srgb, var(--foreground) 20%, transparent)" : "none",
              }}
            >
              {y ? `Yearly −${best}%` : "Monthly"}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 grid gap-4 @[640px]:grid-cols-3">
        {plans.map((p) => (
          <Card
            key={p.name}
            plan={p}
            yearly={yearly}
            currency={currency}
            height={cardHeight}
            flipOnHover={flipOnHover}
            pal={pal}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
