'use client';

/**
 * FormField, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { FieldLabel } from '../field-label/FieldLabel';
import { HelperText } from '../helper-text/HelperText';
import { hasContent } from './FormField.logic';
import type { FormFieldProps } from './FormField.types';
import {
  formFieldContentVariants,
  formFieldLabelRowVariants,
  formFieldLabelVariants,
  formFieldVariants,
} from './FormField.variants';

export const FormField = React.forwardRef<HTMLDivElement | HTMLFieldSetElement, FormFieldProps>(
  (
    {
      children,
      variant = 'vertical',
      className,
      WrapperComponent = 'div',
      errorText,
      helperText,
      helperTextId: helperTextIdProp,
      label,
      suffix,
      tooltip,
      tooltipAriaLabel,
      aside,
      ...props
    },
    ref,
  ) => {
    const generatedHelperTextId = React.useId();
    const helperTextId = helperTextIdProp || generatedHelperTextId;
    const hasHelperText = Boolean(errorText || helperText);

    const helperTextComponent = hasHelperText ? (
      <HelperText
        key={errorText ? 'error' : 'helper'}
        state={errorText ? 'error' : 'default'}
        showIcon={!!errorText}
        id={helperTextId}
      >
        {errorText || helperText}
      </HelperText>
    ) : null;

    let control = children;
    if (
      hasHelperText &&
      React.isValidElement<React.AriaAttributes>(children) &&
      children.type !== React.Fragment
    ) {
      const own = children.props;
      // A control that already points at helperTextId keeps one copy, so the text is read once.
      const describedBy = new Set(own['aria-describedby']?.split(/\s+/).filter(Boolean));
      describedBy.add(helperTextId);
      control = React.cloneElement(children, {
        'aria-describedby': [...describedBy].join(' '),
        'aria-invalid': errorText ? true : own['aria-invalid'],
      });
    }

    const content = (
      <>
        <div className={formFieldLabelVariants({ variant })}>
          <div data-slot="form-field-label-row" className={formFieldLabelRowVariants()}>
            <FieldLabel {...props}>
              {label}
              <FieldLabel.RequiredIndicator />
              {hasContent(suffix) && (
                <>
                  {' '}
                  <FieldLabel.Suffix>{suffix}</FieldLabel.Suffix>
                </>
              )}
            </FieldLabel>
            {hasContent(tooltip) && (
              <FieldLabel.Tooltip aria-label={tooltipAriaLabel}>{tooltip}</FieldLabel.Tooltip>
            )}
            {hasContent(aside) && <FieldLabel.Aside>{aside}</FieldLabel.Aside>}
          </div>
          {variant === 'horizontal' && helperTextComponent}
        </div>
        <div className={formFieldContentVariants({ variant })}>
          {control}
          {variant === 'vertical' && helperTextComponent}
        </div>
      </>
    );
    const combinedClassName = cn(formFieldVariants({ variant }), className);

    if (WrapperComponent === 'fieldset') {
      return (
        <fieldset
          ref={ref as React.Ref<HTMLFieldSetElement>}
          data-slot="form-field"
          className={combinedClassName}
        >
          {content}
        </fieldset>
      );
    }

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        data-slot="form-field"
        className={combinedClassName}
      >
        {content}
      </div>
    );
  },
);

FormField.displayName = 'FormField';
