/**
 * Page states, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { BookUserIcon, ChartLineIcon, ChartPieIcon, CircleHelpIcon, CreditCardIcon, HandCoinsIcon, HouseIcon, InboxIcon, KeyRoundIcon, PlugIcon, SettingsIcon, UsersIcon } from "../../lib/icons";

/*
  One customer's overview in Orbit: Halcyon Freight, an Enterprise customer of Lagune Studio paying
  $18,500 a month, so its renewal is worth $222,000 a year. The page has four modules; the sample
  content below is what two of them hold once their data is in. Invoices never arrive (the module
  stays loading) and there are no notes yet.
*/

/** The product is Orbit; the workspace is Lagune Studio. */
export const product = { name: 'Orbit' };
export const workspace = { name: 'Lagune Studio', initials: 'LS' };
export const account = { name: 'Mariam Ouédraogo', email: 'mariam@lagunestudio.example', initials: 'MO' };

export type NavLink = {
  id: string;
  label: string;
  icon: RemixiconComponentType;
  /** The icon while the page is open (a line icon swaps for its fill). */
  activeIcon?: RemixiconComponentType;
};

export const mainLinks: NavLink[] = [
  { id: 'home', label: 'Home', icon: HouseIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  {
    id: 'customers',
    label: 'Customers',
    icon: BookUserIcon,
    activeIcon: BookUserIcon,
  },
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

/** The customer the page is about. */
export const customer = { name: 'Halcyon Freight' };

/** The last time the page heard from the server, in the viewer's own time. */
export const lastSynced = '2026-11-10T10:42:00';

export type Deal = {
  id: string;
  name: string;
  /** Where the deal stands; its badge takes the stage's colour. */
  stage: 'Discovery' | 'Qualified' | 'Proposal' | 'Negotiation';
  closes: string;
  /** A year of the deal, in dollars. */
  value: number;
};

/** Open deals with the customer, the nearest close date first. */
export const deals: Deal[] = [
  {
    id: 'renewal-2027',
    name: 'Enterprise renewal',
    stage: 'Negotiation',
    closes: '2026-12-15',
    value: 222_000,
  },
  {
    id: 'analytics',
    name: 'Analytics add-on',
    stage: 'Proposal',
    closes: '2027-01-22',
    value: 36_000,
  },
  {
    id: 'emea-depots',
    name: 'EMEA depots, 60 seats',
    stage: 'Discovery',
    closes: '2027-02-26',
    value: 64_800,
  },
  {
    id: 'priority-support',
    name: 'Priority support',
    stage: 'Qualified',
    closes: '2027-03-12',
    value: 12_000,
  },
];

export type Ticket = {
  id: string;
  subject: string;
  /** Its badge takes the colour of its meaning. */
  status: 'Open' | 'Pending' | 'Solved';
  opened: string;
  replies: number;
};

/** The customer's support tickets, newest first: what the help desk answers once it is reached. */
export const tickets: Ticket[] = [
  {
    id: '4821',
    subject: 'Drivers signed out',
    status: 'Open',
    opened: '2026-11-09',
    replies: 3,
  },
  {
    id: '4807',
    subject: 'Export misses depots',
    status: 'Pending',
    opened: '2026-11-05',
    replies: 5,
  },
  {
    id: '4779',
    subject: 'New billing address',
    status: 'Solved',
    opened: '2026-10-29',
    replies: 2,
  },
  {
    id: '4752',
    subject: 'Higher API rate limit',
    status: 'Solved',
    opened: '2026-10-21',
    replies: 6,
  },
];
