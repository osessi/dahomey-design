"use client";

/**
 * Plage de dates dans les calendriers du monde demo, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {useState} from 'react';
import {I18nProvider} from 'react-aria-components/I18nProvider';
import {parseDate} from '@internationalized/date';
import {RangeCalendar} from '@/registry/dahomey/reactaria/ui/range-calendar';
import {Select, SelectItem} from '@/registry/dahomey/reactaria/ui/select';

// The docs example « International calendars »: the locale (and its calendar extension) picked in a select.
const CALENDARS = [
  {id: 'hi-IN-u-ca-indian', name: 'Indien national (hindi)'},
  {id: 'fr-FR', name: 'Grégorien (français)'},
  {id: 'ar-SA-u-ca-islamic-umalqura', name: 'Hégirien Umm al-Qura (arabe)'},
  {id: 'he-IL-u-ca-hebrew', name: 'Hébraïque (hébreu)'},
  {id: 'fa-IR-u-ca-persian', name: 'Persan (persan)'},
  {id: 'ja-JP-u-ca-japanese', name: 'Japonais, par ères (japonais)'},
  {id: 'th-TH-u-ca-buddhist', name: 'Bouddhiste (thaï)'},
  {id: 'am-ET-u-ca-ethiopic', name: 'Éthiopien (amharique)'},
  {id: 'zh-TW-u-ca-roc', name: 'République de Chine (chinois)'}
];

export default function Demo() {
  let [locale, setLocale] = useState('hi-IN-u-ca-indian');
  return (
    <div className="flex flex-col items-center gap-5">
      <Select label="Calendrier" value={locale} onChange={(key) => setLocale(String(key))} items={CALENDARS} className="w-full max-w-[280px]">
        {(calendar) => <SelectItem id={calendar.id}>{calendar.name}</SelectItem>}
      </Select>
      <I18nProvider locale={locale}>
        <RangeCalendar
          aria-label="Période du séjour"
          defaultValue={{
            start: parseDate('2025-02-03'),
            end: parseDate('2025-02-12')
          }} />
      </I18nProvider>
    </div>
  );
}