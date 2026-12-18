'use client';

/**
 * Calendar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { CalendarFooterProps } from './Calendar.types';
import { calendarFooterClassName } from './Calendar.variants';

const CalendarFooter = ({ footer }: CalendarFooterProps) => {
  if (typeof footer === 'string') {
    return (
      <div data-slot="calendar-footer" className={calendarFooterClassName}>
        {footer}
      </div>
    );
  }

  return <>{footer}</>;
};

CalendarFooter.displayName = 'CalendarFooter';

export { CalendarFooter };
