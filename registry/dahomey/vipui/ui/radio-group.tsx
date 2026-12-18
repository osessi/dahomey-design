"use client";

/**
 * Radio Group, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
} from "react";
import {
  RadioButton as AriaRadioButton,
  type RadioButtonProps as AriaRadioButtonProps,
  RadioField as AriaRadioField,
  type RadioFieldProps as AriaRadioFieldProps,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  composeRenderProps,
  FieldError,
  Label,
  Text,
  type ValidationResult,
} from "react-aria-components";
import { tv, type VariantProps } from "../kit/tv";
import { cn } from "./utils";
import {
  choiceCardStyles,
  fieldDescriptionStyles,
  fieldErrorStyles,
} from "./field-styles";

const radioFieldStyles = tv({
  base: "relative flex min-w-0 flex-col justify-center gap-1 py-1 text-sm text-foreground disabled:opacity-50",
  variants: {
    variant: {
      default: "",
      card: choiceCardStyles,
    },
  },
  defaultVariants: { variant: "default" },
});

type RadioVariant = NonNullable<
  VariantProps<typeof radioFieldStyles>["variant"]
>;

const RadioVariantContext = createContext<RadioVariant>("default");

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, "children"> {
  ref?: React.Ref<HTMLDivElement>;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: string | ((validation: ValidationResult) => string);
  children: ReactNode;
}

export function RadioGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <AriaRadioGroup
      {...props}
      data-slot="radio-group"
      className={composeRenderProps(className, (className) =>
        cn(
          "group/radio-group flex min-w-0 flex-col gap-1 orientation-horizontal:flex-row orientation-horizontal:flex-wrap orientation-horizontal:gap-x-6",
          className,
        ),
      )}
    >
      {label != null && <RadioGroupLabel>{label}</RadioGroupLabel>}
      {description != null && (
        <RadioGroupDescription>{description}</RadioGroupDescription>
      )}
      {children}
      {(label != null || description != null || errorMessage != null) && (
        <RadioGroupError>{errorMessage}</RadioGroupError>
      )}
    </AriaRadioGroup>
  );
}

export function RadioGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      {...props}
      data-slot="radio-group-label"
      className={cn(
        "w-full pb-1 text-sm font-semibold text-foreground wrap-anywhere",
        className,
      )}
    />
  );
}

export function RadioGroupDescription({
  className,
  ...props
}: React.ComponentProps<typeof Text>) {
  return (
    <Text
      {...props}
      slot="description"
      data-slot="radio-group-description"
      className={cn(
        fieldDescriptionStyles,
        "w-full pb-1 [[data-slot=radio-group-label]+&]:-mt-1",
        className,
      )}
    />
  );
}

export function RadioGroupItems({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      data-slot="radio-group-items"
      className={cn(
        "flex w-full flex-col gap-1 group-orientation-horizontal/radio-group:flex-row group-orientation-horizontal/radio-group:flex-wrap group-orientation-horizontal/radio-group:gap-x-6",
        className,
      )}
    />
  );
}

export function RadioGroupError({
  className,
  ...props
}: React.ComponentProps<typeof FieldError>) {
  return (
    <FieldError
      {...props}
      data-slot="radio-group-error"
      className={cn(fieldErrorStyles, "w-full", className)}
    />
  );
}

export interface RadioProps extends Omit<RadioFieldProps, "children"> {
  /** The label. Omit it and pass aria-label when the option has no visible label. */
  children?: ReactNode;
  description?: ReactNode;
}

export function Radio({ children, description, ...props }: RadioProps) {
  return (
    <RadioField {...props}>
      <RadioButton>
        <RadioIndicator />
        {children != null && <RadioLabel>{children}</RadioLabel>}
      </RadioButton>
      {description != null && (
        <RadioDescription>{description}</RadioDescription>
      )}
    </RadioField>
  );
}

export interface RadioFieldProps extends AriaRadioFieldProps {
  ref?: React.Ref<HTMLDivElement>;
  variant?: RadioVariant;
}

export function RadioField({
  variant = "default",
  className,
  ...props
}: RadioFieldProps) {
  return (
    <RadioVariantContext.Provider value={variant}>
      <AriaRadioField
        {...props}
        data-slot="radio"
        data-variant={variant}
        className={composeRenderProps(className, (className) =>
          radioFieldStyles({ variant, className }),
        )}
      />
    </RadioVariantContext.Provider>
  );
}

export function RadioButton({
  className,
  ...props
}: AriaRadioButtonProps & React.RefAttributes<HTMLLabelElement>) {
  const variant = useContext(RadioVariantContext);
  return (
    <AriaRadioButton
      {...props}
      data-slot="radio-button"
      className={composeRenderProps(className, (className) =>
        cn(
          "group/radio flex min-w-0 cursor-pointer items-center gap-3 disabled:cursor-default read-only:cursor-default",
          // Extends the hit area to 44px on touch screens without adding row
          // height. Descriptions stay outside it.
          variant === "default" &&
            "relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-[max(100%,2.75rem)] pointer-coarse:after:-translate-y-1/2",
          // Card only: the card itself is the target, so include the padding
          // and description. Keep descriptions plain text in this variant.
          variant === "card" && "items-start after:absolute after:inset-0",
          className,
        ),
      )}
    />
  );
}

export function RadioIndicator({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  const variant = useContext(RadioVariantContext);
  return (
    <span
      {...props}
      aria-hidden="true"
      data-slot="radio-indicator"
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full border border-muted-foreground/75 bg-card transition-[background-color,border-color,box-shadow,outline-color,outline-offset,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/radio:border-primary motion-safe:group-pressed/radio:scale-90 group-selected/radio:border-primary group-selected/radio:bg-primary group-selected/radio:shadow-none group-invalid/radio:border-destructive group-invalid/radio:group-hover/radio:border-destructive group-invalid/radio:group-selected/radio:bg-destructive forced-colors:border-[ButtonText] forced-colors:group-selected/radio:border-[Highlight] forced-colors:group-selected/radio:bg-[Highlight] forced-colors:group-disabled/radio:border-[GrayText] forced-colors:group-disabled/radio:bg-[Canvas]",
        variant === "default" &&
          "outline-offset-4 outline-transparent group-focus-visible/radio:outline-2 group-focus-visible/radio:outline-offset-2 group-focus-visible/radio:outline-ring motion-reduce:outline-offset-2",
        className,
      )}
    >
      <span className="size-2 scale-0 rounded-full bg-primary-foreground transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-selected/radio:scale-100 group-selected/radio:duration-350 group-selected/radio:ease-[cubic-bezier(0.34,1.36,0.64,1)] motion-reduce:transition-none forced-colors:bg-[HighlightText] forced-colors:group-disabled/radio:bg-[GrayText]" />
    </span>
  );
}

export function RadioLabel({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      data-slot="radio-label"
      className={cn("min-w-0 font-medium wrap-anywhere", className)}
    />
  );
}

export function RadioDescription({
  className,
  ...props
}: React.ComponentProps<typeof Text>) {
  return (
    <Text
      {...props}
      slot="description"
      data-slot="radio-description"
      className={cn(fieldDescriptionStyles, "ps-8", className)}
    />
  );
}
