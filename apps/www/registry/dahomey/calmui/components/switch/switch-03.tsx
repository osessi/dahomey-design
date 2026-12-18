/**
 * Switch with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldLabel } from "../../primitives/field";
import { Switch } from "@/components/dahomey/switch";

export default function SwitchWithLabelDemo() {
  return (
    <Field className="w-fit" orientation="horizontal">
      <Switch id="switch-airplane-mode" />
      <FieldLabel htmlFor="switch-airplane-mode">Airplane mode</FieldLabel>
    </Field>
  );
}
