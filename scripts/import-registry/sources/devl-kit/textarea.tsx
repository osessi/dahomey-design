import type * as React from "react";
import { cn } from "@/lib/utils";
import { FIELD } from "./input";

export type TextareaProps = React.ComponentProps<"textarea"> & { unstyled?: boolean; size?: "sm" | "default" | "lg" };

export function Textarea({ className, unstyled = false, size, ...props }: TextareaProps) {
  void size;
  return <textarea data-slot="textarea" className={cn(!unstyled && FIELD, !unstyled && "min-h-16 px-3 py-2 leading-relaxed", className)} {...props} />;
}
