"use client";

/**
 * Tarifs en trois formules, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Rosette as CheckIcon } from "../../kit/rosette";
import { useState } from "react";
import { AnimatedNumber } from "../../ui/animated-number";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { ToggleButton } from "../../ui/toggle-button";
import { ToggleButtonGroup } from "../../ui/toggle-button-group";
import { cn } from "../../ui/utils";

type Cycle = "monthly" | "yearly";

const plans = [
  {
    name: "Starter",
    description: "For one person who wants to try the product.",
    monthly: 0,
    yearly: 0,
    action: "Start for free",
    features: ["1 project", "3 team members", "10 GB storage", "Email help"],
  },
  {
    name: "Pro",
    description: "For small teams that ship each week.",
    monthly: 24,
    yearly: 19,
    action: "Start a free trial",
    popular: true,
    features: [
      "Unlimited projects",
      "10 team members",
      "100 GB storage",
      "Custom domains",
      "Help in 24 hours",
    ],
  },
  {
    name: "Business",
    description: "For companies with security and audit needs.",
    monthly: 59,
    yearly: 47,
    action: "Talk to sales",
    features: [
      "Everything in Pro",
      "50 team members",
      "1 TB storage",
      "Single sign-on",
      "Audit log",
    ],
  },
];

const priceFormat: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
};

export function PricingPlans() {
  const [cycle, setCycle] = useState<Cycle>("monthly");

  return (
    <section aria-labelledby="pricing-title">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="accent">Pricing</Badge>
        <h1
          id="pricing-title"
          className="mt-4 text-balance text-4xl font-semibold tracking-[-0.055em] sm:text-5xl"
        >
          A plan for each stage of your team
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Start for free. Change or cancel your plan at any time.
        </p>
        <ToggleButtonGroup
          aria-label="Billing cycle"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[cycle]}
          onSelectionChange={(keys) => {
            const [next] = keys;
            if (next === "monthly" || next === "yearly") setCycle(next);
          }}
          className="mx-auto mt-8"
        >
          <ToggleButton id="monthly" variant="segmented">
            Monthly
          </ToggleButton>
          <ToggleButton id="yearly" variant="segmented">
            Yearly
            <span className="rounded-sm bg-brand-3/12 px-2 py-0.5 text-[11px] font-semibold text-[color-mix(in_oklab,var(--brand-3)_58%,var(--foreground))]">
              −20%
            </span>
          </ToggleButton>
        </ToggleButtonGroup>
      </div>
      <ul className="mt-12 grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <li
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl bg-card p-5 shadow-[none] ring-1 ring-border/70 sm:p-6",
              plan.popular && "ring-2 ring-primary lg:-my-3 lg:py-9",
            )}
          >
            {plan.popular && (
              <Badge
                variant="accent"
                className="absolute -top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2"
              >
                Most popular
              </Badge>
            )}
            <h2 className="text-lg font-semibold tracking-[-0.03em]">
              {plan.name}
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {plan.description}
            </p>
            <p className="mt-5 flex items-baseline gap-1">
              <AnimatedNumber
                value={plan[cycle]}
                formatOptions={priceFormat}
                className="text-4xl font-semibold tracking-[-0.05em]"
              />
              <span className="text-sm text-muted-foreground">
                per seat each month
              </span>
            </p>
            <p className="mt-1 h-5 text-xs text-muted-foreground">
              {cycle === "yearly" && plan.yearly > 0
                ? `$${plan.yearly * 12} billed once a year`
                : ""}
            </p>
            <Button
              variant={plan.popular ? "default" : "outline"}
              className="mt-5 w-full"
            >
              {plan.action}
            </Button>
            <ul className="mt-6 grid gap-3 border-t border-border/70 pt-5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <CheckIcon
                    size={16}
                    strokeWidth={2.5}
                    className="shrink-0 text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]"
                    aria-hidden="true"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center text-sm text-muted-foreground">
        Prices are in US dollars. Taxes can apply.
      </p>
    </section>
  );
}
