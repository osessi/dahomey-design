/**
 * Spinner Colors, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Spinner } from "../../primitives/spinner";

const SpinnerColorsDemo = () => (
  <div className="flex items-center gap-6">
    <Spinner className="size-6 text-destructive" />
    <Spinner className="size-6 text-brand-3" />
    <Spinner className="size-6 text-primary" />
    <Spinner className="size-6 text-primary" />
    <Spinner className="size-6 text-brand-2" />
  </div>
);

export default SpinnerColorsDemo;
