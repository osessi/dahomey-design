/**
 * Switch with Label and Description, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "../../primitives/field";
import { Switch } from "@/components/dahomey/switch";

export default function SwitchWithDescriptionDemo() {
  return (
    <FieldLabel className="max-w-sm" htmlFor="switch-marketing">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>Marketing emails</FieldTitle>
          <FieldDescription>
            Receive emails about new products and features.
          </FieldDescription>
        </FieldContent>
        <Switch defaultChecked id="switch-marketing" />
      </Field>
    </FieldLabel>
  );
}
