"use client";

/**
 * Calendrier fiscal 4-5-4 demo, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {I18nProvider} from 'react-aria-components/I18nProvider';
import {FiscalCalendar} from '@/registry/dahomey/reactaria/fiscal-calendar';

// The docs example « Custom calendar systems », shown in French like the rest of the site.
export default function Demo() {
  return (
    <I18nProvider locale="fr-FR">
      <FiscalCalendar />
    </I18nProvider>
  );
}