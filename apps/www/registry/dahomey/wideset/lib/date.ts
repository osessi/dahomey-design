/**
 * Date helpers, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { format, formatISO, parse } from 'date-fns';
import { DATE_FORMAT, DATE_ISO_FORMAT, DATE_PARSE_REFERENCE } from './consts';

export const formatDateToISOString = (day: Date | undefined) =>
  day && formatISO(day, { representation: 'date' });

export const formatISODateToAnotherFormat = (
  day: string | undefined,
  dateFormat: string = DATE_FORMAT,
) => (day ? format(parseISODate(day)!, dateFormat) : undefined);

export const parseISODate = (day: string | undefined) =>
  day ? parse(day, DATE_ISO_FORMAT, DATE_PARSE_REFERENCE) : undefined;
