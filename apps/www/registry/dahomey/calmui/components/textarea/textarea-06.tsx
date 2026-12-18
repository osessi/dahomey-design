/**
 * Textarea with Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpIcon } from "lucide-react";
import { Field, FieldLabel } from "../../primitives/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "../../primitives/input-group";

export default function TextareaWithButtonDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="textarea-comment">Comment</FieldLabel>
      <InputGroup>
        <InputGroupTextarea
          id="textarea-comment"
          placeholder="Add a comment..."
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton className="ml-auto" size="sm" variant="default">
            Post
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
