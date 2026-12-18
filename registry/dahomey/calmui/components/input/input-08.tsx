/**
 * Input with Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldLabel } from "../../primitives/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../../primitives/input-group";

export default function InputWithButtonDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="input-subscribe">Newsletter</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="input-subscribe"
          placeholder="you@example.com"
          type="email"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary">Subscribe</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
