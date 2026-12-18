'use client';

/**
 * DatePicker, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef, useState } from 'react';
import type { OnSelectHandler } from 'react-day-picker';
import { formatDateToISOString, formatISODateToAnotherFormat, parseISODate } from '../../lib/date';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { Calendar } from '../calendar/Calendar';
import { Popup } from '../popup/Popup';
import type { DatePickerProps } from './DatePicker.types';
import { DatePickerTrigger } from './DatePickerTrigger';

const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      className,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      onSelect,
      selected,
      defaultSelected,
      dateFormat,
      placeholder = 'Pick a date',
      size,
      preset,
      variant,
      disabled,
      disabledDates,
      defaultMotion,
      ...calendarProps
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const [isOpen, setIsOpen] = useState(false);
    const [internalSelected, setInternalSelected] = useState<string | undefined>(defaultSelected);

    const isControlled = selected !== undefined;
    const currentSelected = isControlled ? selected : internalSelected;

    const handleSelect: OnSelectHandler<Date | undefined> = (day) => {
      const iso = formatDateToISOString(day);
      if (!isControlled) setInternalSelected(iso);
      setIsOpen(false);
      onSelect?.(iso);
    };

    return (
      <Popup onOpenChange={setIsOpen} open={isOpen}>
        <Popup.Trigger {...{ asChild: true }}>
          <DatePickerTrigger
            data-slot="date-picker"
            ref={ref}
            id={id}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            className={className}
            placeholder={placeholder}
            value={formatISODateToAnotherFormat(currentSelected, dateFormat) ?? ''}
            size={size}
            preset={preset}
            variant={variant}
            disabled={disabled}
            defaultMotion={motion}
          />
        </Popup.Trigger>
        <Popup.Container align="start" className="w-auto" defaultMotion={motion}>
          <Calendar
            {...calendarProps}
            selected={parseISODate(currentSelected)}
            onSelect={handleSelect}
            mode="single"
            disabled={disabledDates}
            defaultMotion={motion}
          />
        </Popup.Container>
      </Popup>
    );
  },
);
DatePicker.displayName = 'DatePicker';

export { DatePicker };
