/**
 * Report dialog, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { BookUserIcon, ChartLineIcon, ChartPieIcon, CircleHelpIcon, CreditCardIcon, HandCoinsIcon, HouseIcon, InboxIcon, KeyRoundIcon, NewspaperIcon, PlugIcon, SettingsIcon, UsersIcon } from "../../lib/icons";

/*
  Lagune Studio's feed on a Tuesday afternoon. Under Josué's update about Juniper Legal, Léon has
  posted a customer's personal mobile number for the whole workspace to see. Mariam reports the
  comment; the dialog is open on load.
*/

/** The product is Orbit; the workspace is Lagune Studio. */
export const product = { name: 'Orbit' };
export const workspace = { name: 'Lagune Studio', initials: 'LS' };
export const account = { name: 'Mariam Ouédraogo', email: 'mariam@lagunestudio.example', initials: 'MO' };

/** The sample is frozen at this moment (local time). */
export const NOW_AT = '2026-11-10T14:30';
export const NOW = new Date(NOW_AT);

export type NavLink = {
  id: string;
  label: string;
  icon: RemixiconComponentType;
  /** The icon while the page is open (a line icon swaps for its fill). */
  activeIcon?: RemixiconComponentType;
};

export const mainLinks: NavLink[] = [
  { id: 'home', label: 'Home', icon: HouseIcon },
  { id: 'feed', label: 'Feed', icon: NewspaperIcon, activeIcon: NewspaperIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'customers', label: 'Customers', icon: BookUserIcon },
  { id: 'deals', label: 'Deals', icon: HandCoinsIcon },
  { id: 'revenue', label: 'Revenue', icon: ChartLineIcon },
  { id: 'reports', label: 'Reports', icon: ChartPieIcon },
];

export const settingsLinks: NavLink[] = [
  { id: 'general', label: 'General', icon: SettingsIcon },
  { id: 'members', label: 'Members', icon: UsersIcon },
  { id: 'billing', label: 'Billing', icon: CreditCardIcon },
  { id: 'integrations', label: 'Integrations', icon: PlugIcon },
  { id: 'api-keys', label: 'API keys', icon: KeyRoundIcon },
];

export const helpLink: NavLink = { id: 'help', label: 'Help and support', icon: CircleHelpIcon };

export type Person = {
  name: string;
  initials: string;
  role: string;
  /** Pinned only for the signed-in user, to match the sidebar's account. */
  color?: 'orange';
};

const josue: Person = { name: 'Josué Wabi', initials: 'JW', role: 'Account executive' };
const pelagie: Person = { name: 'Pélagie Rabo', initials: 'PR', role: 'Account executive' };
const tidjani: Person = { name: 'Tidjani Bello', initials: 'TB', role: 'Sales engineer' };
const leon: Person = { name: 'Léon Mensah', initials: 'LM', role: 'Sales development' };
const nafissa: Person = { name: 'Nafissa Adjovi', initials: 'NA', role: 'Customer success' };
const didier: Person = { name: 'Didier Raimi', initials: 'DR', role: 'Account executive' };

export type Comment = { id: string; author: Person; at: string; text: string };

export type Post = {
  id: string;
  author: Person;
  /** Local date and time. */
  at: string;
  text: string;
  /** Oldest first. */
  comments: Comment[];
};

/** What can be reported: a post or one of its comments, with what the dialog quotes of it. */
export type Reportable = {
  kind: 'post' | 'comment';
  id: string;
  author: Person;
  at: string;
  text: string;
};

/** Newest first. */
export const posts: Post[] = [
  {
    id: 'juniper-security',
    author: josue,
    at: '2026-11-10T13:55',
    text: 'Juniper Legal signed off on the security review this morning. Their partners have the order form and I expect a signature by Friday. Thanks to Pélagie for turning the questionnaire around in a day.',
    comments: [
      {
        id: 'c1',
        author: pelagie,
        at: '2026-11-10T13:58',
        text: 'Glad it helped. Their security lead said it was the quickest review they have had.',
      },
      {
        id: 'c2',
        author: tidjani,
        at: '2026-11-10T14:04',
        text: 'Does Friday still hold if they ask for changes to the DPA?',
      },
      {
        id: 'c3',
        author: leon,
        at: '2026-11-10T14:12',
        text: 'If the DPA stalls, their general counsel gave me her personal mobile: +1 415 555 0136. She said to call any time, evenings too.',
      },
    ],
  },
  {
    id: 'tidewater-onboarding',
    author: nafissa,
    at: '2026-11-09T16:40',
    text: 'Tidewater Energy finished onboarding two weeks early and all 60 seats are active. If you are talking to other energy companies, their procurement lead is happy to take a reference call.',
    comments: [],
  },
  {
    id: 'forecast-walkthrough',
    author: didier,
    at: '2026-11-06T11:15',
    text: 'I recorded a ten-minute walkthrough of the new forecast view for anyone running a demo this week. It covers the commit and best-case columns and how to filter by owner.',
    comments: [],
  },
];

/** The comment being reported when the page loads. */
export const REPORTED_ON_LOAD = 'c3';

/** Why something is reported, in the order the dialog lists them. The last asks for details. */
export const REASONS = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'sensitive', label: 'Sensitive information' },
  { value: 'other', label: 'Something else' },
] as const;

export type Reason = (typeof REASONS)[number]['value'];
