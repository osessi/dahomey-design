"use client";

/**
 * Form, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Form as AriaForm, type FormProps } from "react-aria-components";
import { cn } from "./utils";

export function Form({
  className,
  ...props
}: FormProps & React.RefAttributes<HTMLFormElement>) {
  return (
    <AriaForm
      {...props}
      data-slot="form"
      className={cn("grid gap-4", className)}
    />
  );
}
