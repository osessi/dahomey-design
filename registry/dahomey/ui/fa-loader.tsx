"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type FaSign as FaSignMarks, signFromIndex, signToIndex } from "@/lib/fa";
import { FaSign } from "@/components/dahomey/fa-sign";

const LOADER_SIZES = { sm: 20, md: 32, lg: 48 } as const;
const STEP_MS = 1400;
const DEFAULT_SIGN: FaSignMarks = [2, 1, 2, 2, 1, 1, 2, 1];

/**
 * Next sign in the loader's walk. A full-period linear congruential step
 * (a = 97, c = 59, mod 256): it visits all 256 signs before repeating, and
 * consecutive signs differ by several marks, so each change reads as a morph.
 */
export function nextLoaderSign(sign: FaSignMarks): FaSignMarks {
  return signFromIndex((signToIndex(sign) * 97 + 59) & 0xff);
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(reducedMotionQuery);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** True when the user asks for reduced motion (and during server rendering). */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
}

export type FaLoaderProps = Omit<React.ComponentProps<"span">, "children"> & {
  size?: keyof typeof LOADER_SIZES;
  /** Accessible name announced by screen readers. */
  label?: string;
  /** Sign shown first, and the only one shown when motion is reduced. */
  sign?: FaSignMarks | number;
  /** Any CSS colour. Defaults to the theme's primary colour. */
  color?: string;
};

/**
 * A loading indicator drawn as a Fa sign. Its marks light up one after the
 * other while the sign morphs, mark by mark, into the next one. Under
 * prefers-reduced-motion it shows a still sign.
 */
export function FaLoader({
  size = "md",
  label = "Loading",
  sign = DEFAULT_SIGN,
  color,
  className,
  ...props
}: FaLoaderProps) {
  const initialIndex = signToIndex(typeof sign === "number" ? signFromIndex(sign) : sign);
  const [index, setIndex] = React.useState(initialIndex);
  const [startIndex, setStartIndex] = React.useState(initialIndex);
  if (startIndex !== initialIndex) {
    // The `sign` prop changed: restart the walk from it.
    setStartIndex(initialIndex);
    setIndex(initialIndex);
  }
  const reduced = usePrefersReducedMotion();

  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(
      () => setIndex((i) => signToIndex(nextLoaderSign(signFromIndex(i)))),
      STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [reduced]);

  const current = signFromIndex(reduced ? initialIndex : index);

  return (
    <span
      role="status"
      aria-label={label}
      className={cn("dh-fa-run inline-flex items-center", !color && "text-primary", className)}
      {...props}
    >
      <FaSign sign={current} size={LOADER_SIZES[size]} color={color} />
    </span>
  );
}
