/**
 * Disabled Switch, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Switch } from "@/components/dahomey/switch";

const SwitchDisabledDemo = () => (
  <div className="flex items-center gap-3">
    <Switch aria-label="Disabled" disabled />
    <Switch aria-label="Disabled checked" defaultChecked disabled />
  </div>
);

export default SwitchDisabledDemo;
