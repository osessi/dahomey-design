/**
 * Loading Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import { Spinner } from "../../primitives/spinner";

const LoadingButtonDemo = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button aria-label="Loading" disabled size="icon">
      <Spinner />
    </Button>
    <Button disabled>
      <Spinner data-icon="inline-start" /> Loading
    </Button>
    <Button disabled variant="outline">
      <Spinner data-icon="inline-start" /> Please wait
    </Button>
  </div>
);

export default LoadingButtonDemo;
