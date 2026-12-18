"use client";

/**
 * Label, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "./foundation.css";
import * as React from 'react'
import './label.css'
import { labelPresentationAttributes, labelPresentationClassName } from './internal/label-presentation'
import { InputAppearanceContext, type InputSurfaceVariant } from './internal/input-appearance'

export type LabelProps = React.ComponentPropsWithoutRef<'label'> & { variant?: InputSurfaceVariant; required?: boolean; optional?: boolean; disabled?: boolean; invalid?: boolean }
export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(function Label({ required = false, optional = false, variant, disabled: disabledProp, invalid: invalidProp, className, ...props }, ref) {
  const appearance = React.useContext(InputAppearanceContext)
  const disabled = disabledProp ?? appearance.disabled ?? false
  const invalid = invalidProp ?? appearance.invalid ?? false
  return <label {...props} ref={ref} {...labelPresentationAttributes({ required, optional })} data-variant={variant ?? appearance.variant} data-disabled={disabled || undefined} data-invalid={invalid || undefined} className={labelPresentationClassName(className)} />
})
export default Label
