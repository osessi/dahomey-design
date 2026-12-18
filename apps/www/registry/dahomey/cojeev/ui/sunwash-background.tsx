/**
 * Sunwash background, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import { PatternBackground, type PatternBackgroundProps } from "./pattern-background";

export type SunwashBackgroundProps = Omit<PatternBackgroundProps, "variant">;

export function SunwashBackground(props: SunwashBackgroundProps) {
  return <PatternBackground {...props} variant="sunwash" />;
}
