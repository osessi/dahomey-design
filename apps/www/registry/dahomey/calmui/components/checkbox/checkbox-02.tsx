/**
 * Checkbox with Description, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkbox } from "@/components/dahomey/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "../../primitives/field";

export default function CheckboxDescriptionDemo() {
  return (
    <Field className="max-w-sm" orientation="horizontal">
      <Checkbox defaultChecked id="checkbox-notifications" />
      <FieldContent>
        <FieldLabel htmlFor="checkbox-notifications">
          Enable notifications
        </FieldLabel>
        <FieldDescription>
          Get notified when someone mentions you or replies to your comments.
        </FieldDescription>
      </FieldContent>
    </Field>
  );
}
