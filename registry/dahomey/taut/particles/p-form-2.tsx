"use client";

/**
 * p-form-2, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "../ui/button";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Form } from "../ui/form";
import { Input } from "../ui/input";

export default function Particle() {
  const [errors, setErrors] = useState<Record<string, string>>({
    domain: "This custom domain is already linked to another project.",
  });

  return (
    <Form
      errors={errors}
      onFormSubmit={(formValues) => {
        const domain = String(formValues.domain ?? "").trim();
        if (!domain.includes(".")) {
          setErrors({
            domain: "Enter a valid hostname (e.g. docs.example.com).",
          });
          return;
        }
        setErrors({});
      }}
    >
      <Field name="domain">
        <FieldLabel>Custom domain</FieldLabel>
        <Input defaultValue="app.example.com" placeholder="docs.example.com" />
        <FieldError />
      </Field>
      <Button className="w-full" type="submit">
        Verify domain
      </Button>
    </Form>
  );
}
