"use client";

/**
 * Form, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Form as Primitive } from "@base-ui/react/form";
import { mergeClassName } from "./lib/utils";

type FormProps<Values extends Primitive.Values = Record<string, unknown>> = Primitive.Props<Values>;
function Form<Values extends Primitive.Values = Record<string, unknown>>({ className, ...props }: FormProps<Values>) {
  return <Primitive<Values> data-slot="form" className={mergeClassName<Primitive.State>("grid min-w-0 gap-5", className)} {...props} />;
}
export { Form };
export type { FormProps };
