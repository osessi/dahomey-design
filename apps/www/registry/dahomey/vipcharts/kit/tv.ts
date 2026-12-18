/**
 * tv() and cn() (Dahomey, on class-variance-authority and tailwind-merge), from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names; later Tailwind classes win over earlier ones. */
export type CnOptions = ClassValue[];
export function cn(...classes: CnOptions): string {
  return twMerge(clsx(classes));
}

type Variants = Record<string, Record<string, ClassValue>>;
type Key<T> = T extends "true" | "false" ? boolean : T;
type Selection<V extends Variants> = { [K in keyof V]?: Key<keyof V[K] & string> };
type Compound<V extends Variants> = { [K in keyof V]?: Key<keyof V[K] & string> | Key<keyof V[K] & string>[] } & { class?: ClassValue; className?: ClassValue };

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- no parent recipe: no inherited variants
type None = {};

type Config<V extends Variants, P extends Variants> = {
  extend?: Recipe<P>;
  base?: ClassValue;
  variants?: V;
  compoundVariants?: Compound<NoInfer<V & P>>[];
  defaultVariants?: Selection<NoInfer<V & P>>;
};

export type Recipe<V extends Variants> = ((props?: Selection<V> & { class?: ClassValue; className?: ClassValue }) => string) & {
  base: ClassValue;
  variants: V;
  compoundVariants: Compound<V>[];
  defaultVariants: Selection<V>;
};

/** The variant props a recipe takes. */
export type VariantProps<R> = R extends Recipe<infer V> ? Selection<V> : never;

/**
 * A class recipe: base classes, then one class list per chosen variant, then the compound
 * variants that match. A boolean variant ({ true: …, false: … }) left unset reads as false.
 */
export function tv<V extends Variants = None, P extends Variants = None>(config: Config<V, P>): Recipe<V & P> {
  const parent = config.extend;
  const base = [parent?.base, config.base];
  const variants = { ...(parent?.variants ?? {}) } as Variants;
  for (const [k, v] of Object.entries(config.variants ?? {})) variants[k] = { ...(variants[k] ?? {}), ...v };
  const compoundVariants = [...(parent?.compoundVariants ?? []), ...(config.compoundVariants ?? [])] as Compound<Variants>[];
  const defaultVariants = { ...(parent?.defaultVariants ?? {}), ...(config.defaultVariants ?? {}) } as Record<string, unknown>;
  const value = (props: Record<string, unknown>, k: string) => {
    const v = props[k] ?? defaultVariants[k];
    if (v === undefined && variants[k] && ("true" in variants[k] || "false" in variants[k])) return false;
    return v;
  };
  const recipe = ((props: Record<string, unknown> = {}) => {
    const picked = Object.keys(variants).map((k) => {
      const v = value(props, k);
      return v === undefined || v === null ? undefined : variants[k][String(v)];
    });
    const compounds = compoundVariants
      .filter((c) => Object.entries(c).every(([k, want]) => k === "class" || k === "className" || (Array.isArray(want) ? want.includes(value(props, k) as never) : value(props, k) === want)))
      .map((c) => [c.class, c.className]);
    return twMerge(clsx(base, picked, compounds, props.class as ClassValue, props.className as ClassValue));
  }) as Recipe<V & P>;
  return Object.assign(recipe, { base: config.base, variants, compoundVariants, defaultVariants }) as Recipe<V & P>;
}
