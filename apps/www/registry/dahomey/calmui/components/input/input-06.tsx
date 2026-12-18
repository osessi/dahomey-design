"use client";

/**
 * Input with Character Count, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Field, FieldLabel } from "../../primitives/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "../../primitives/input-group";

const MAX_LENGTH = 20;

export default function InputCharacterCountDemo() {
  const [value, setValue] = useState("");

  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="input-username-count">Username</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="input-username-count"
          maxLength={MAX_LENGTH}
          onChange={(event) => setValue(event.target.value)}
          placeholder="koffi"
          value={value}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText className="tabular-nums">
            {value.length}/{MAX_LENGTH}
          </InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
