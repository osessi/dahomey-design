"use client";

/**
 * Fieldset demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldControl, FieldLabel } from "@/registry/dahomey/neumorphism/field";
import { Fieldset, FieldsetLegend } from "@/registry/dahomey/neumorphism/fieldset";

export default function Example() {
  return (
    <Fieldset>
      <FieldsetLegend>Profile settings</FieldsetLegend>
      <Field name="displayName">
        <FieldLabel>Display name</FieldLabel>
        <FieldControl defaultValue="Aïcha" />
      </Field>
    </Fieldset>
  );
}