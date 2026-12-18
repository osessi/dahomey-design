/**
 * Spinner Sizes, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Spinner } from "../../primitives/spinner";

const SpinnerSizesDemo = () => (
  <div className="flex items-center gap-6">
    <Spinner className="size-3" />
    <Spinner className="size-4" />
    <Spinner className="size-6" />
    <Spinner className="size-8" />
  </div>
);

export default SpinnerSizesDemo;
