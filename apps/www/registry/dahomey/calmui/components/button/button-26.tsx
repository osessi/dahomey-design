/**
 * Disabled Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";

const DisabledButtonDemo = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button disabled>Primary</Button>
    <Button disabled variant="secondary">
      Secondary
    </Button>
    <Button disabled variant="outline">
      Outline
    </Button>
  </div>
);

export default DisabledButtonDemo;
