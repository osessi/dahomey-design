/**
 * Event detail, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { BookUserIcon, CalendarDaysIcon, ChartLineIcon, ChartPieIcon, CircleHelpIcon, CreditCardIcon, HandCoinsIcon, HouseIcon, InboxIcon, KeyRoundIcon, PlugIcon, SettingsIcon, UsersIcon } from "../../lib/icons";
import type { AvatarColor } from '../../ui/avatar/Avatar.colors';

/*
  Lagune Studio's own customer event, as Mariam Ouédraogo sees it on Tuesday 10 November 2026: the
  Revenue Roundtable, an in-person afternoon at the studio in London on Thursday 3 December, for
  customers and prospects. Nafissa Adjovi and Edwige Sossa host it and have invited the sales team.
  Mariam has not answered yet, so the answer is the page's one filled control. 39 people are going.
  London is on GMT in December, so the times below are UTC and London time at once.
*/

/** The product is Orbit; the workspace using it is Lagune Studio. */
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

/** Events is added after Customers: the events a team runs for its customers. */
export const mainLinks: NavLink[] = [
  { id: 'home', label: 'Home', icon: HouseIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'customers', label: 'Customers', icon: BookUserIcon },
  { id: 'events', label: 'Events', icon: CalendarDaysIcon, activeIcon: CalendarDaysIcon },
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
  id: string;
  name: string;
  initials: string;
  /** Where they work: a customer, a prospect, or Lagune Studio. */
  company: string;
  color?: AvatarColor;
};

const person = (id: string, name: string, company: string, color?: AvatarColor): Person => ({
  id,
  name,
  company,
  color,
  initials: name
    .split(' ')
    .map((part) => part[0])
    .join(''),
});

/** The signed-in user, pinned to the sidebar's colour. */
export const me = person('mariam', account.name, workspace.name, 'orange');

export const event = {
  name: 'Revenue Roundtable, London',
  summary: 'An afternoon with customers and prospects on forecasting, renewals and pricing.',
  start: '2026-12-03T13:30:00Z',
  end: '2026-12-03T17:30:00Z',
  timeZone: 'Europe/London',
  format: 'In person',
  venue: {
    name: 'Lagune Studio',
    address: '21 Hoxton Square, London',
    postcode: 'N1 6NN',
    map: 'https://www.openstreetmap.org/search?query=Hoxton%20Square%2C%20London',
  },
  link: 'https://orbit.so/lumen-studio/events/revenue-roundtable-london',
  /** The hosts' deadline for answers, so the kitchen can plan. */
  answerBy: '2026-11-26',
  about: [
    'Twice a year we bring the people who run revenue at our customers into one room. This time it is about the quarter turning: how teams forecast when deals slip, how renewals stop being a surprise, and what a two-year price is worth.',
    'Short talks, then roundtables of eight. Nothing is recorded except the panel, and nothing leaves the room without a name being asked first.',
  ],
};

export type Session = {
  id: string;
  /** ISO start, UTC. */
  at: string;
  title: string;
  /** Who leads it, when someone does. */
  speakers?: string;
  room: string;
};

export const agenda: Session[] = [
  { id: 'arrival', at: '2026-12-03T13:30:00Z', title: 'Arrival and coffee', room: 'Foyer' },
  {
    id: 'welcome',
    at: '2026-12-03T14:00:00Z',
    title: 'Welcome: the year in numbers',
    speakers: 'Edwige Sossa',
    room: 'Main room',
  },
  {
    id: 'panel',
    at: '2026-12-03T14:20:00Z',
    title: 'Panel: forecasting when the quarter turns',
    speakers: 'Irène Sagbo, Omar Lawani and Béatrice Fagla',
    room: 'Main room',
  },
  { id: 'break', at: '2026-12-03T15:10:00Z', title: 'Break', room: 'Foyer' },
  {
    id: 'roundtables',
    at: '2026-12-03T15:30:00Z',
    title: 'Roundtables: renewals, pricing or pipeline',
    speakers: 'Hosted by the Lagune Studio team',
    room: 'Library and Studio 2',
  },
  { id: 'drinks', at: '2026-12-03T16:30:00Z', title: 'Drinks', room: 'Terrace' },
];

export type Speaker = Person & { role: string; line: string };

export const speakers: Speaker[] = [
  {
    ...person('irene', 'Irène Sagbo', 'Halcyon Freight', 'teal'),
    role: 'Head of Operations',
    line: 'Moved forecasting for 400 dispatch routes from a spreadsheet to a weekly review.',
  },
  {
    ...person('omar', 'Omar Lawani', 'Atlas Robotics', 'blue'),
    role: 'Chief Operating Officer',
    line: 'Plans sales for warehouse robots with an eighteen-month lead time.',
  },
  {
    ...person('beatrice', 'Béatrice Fagla', 'Marlow & Finch', 'purple'),
    role: 'Managing Partner',
    line: 'Led the firm-wide rollout across three offices this year.',
  },
  {
    ...person('edwige', 'Edwige Sossa', workspace.name, 'lime'),
    role: 'Revenue operations',
    line: 'Owns the forecast at Lagune Studio and the numbers in the welcome.',
  },
];

export type Host = Person & { role: string; email: string };

export const hosts: Host[] = [
  {
    ...person('nafissa', 'Nafissa Adjovi', workspace.name, 'pink'),
    role: 'Customer success',
    email: 'nafissa@lagunestudio.example',
  },
  { ...speakers[3], email: 'edwige@lagunestudio.example' },
];

/** Who has said they are going, in the order they answered. */
export const going: Person[] = [
  speakers[0],
  speakers[1],
  speakers[2],
  person('samuel', 'Samuel Adeyemi', 'Nokoué Health'),
  person('mirela', 'Mireille Codjia', 'Kestrel Analytics'),
  person('colm', 'Côme Bocovo', 'Juniper Legal'),
  person('farah', 'Farida Houngbo', 'Cobalt Security'),
  person('lena', 'Léna Vodounou', 'Tidewater Energy'),
  hosts[0],
  speakers[3],
  person('hugo', 'Hugues Mêdé', 'Marlow & Finch'),
  person('tariq', 'Tariq Mama', 'Kestrel Analytics'),
  person('andre', 'André Biaou', 'Tidewater Energy'),
  person('josue', 'Josué Wabi', workspace.name),
  person('pelagie', 'Pélagie Rabo', workspace.name),
  person('tidjani', 'Tidjani Bello', workspace.name),
  person('didier', 'Didier Raimi', workspace.name),
  person('amara', 'Amara Ouinsou', 'Fernhill Logistics'),
  person('rhys', 'Rachid Moussa', 'Fernhill Logistics'),
  person('sofia', 'Sofia Loko', 'Pellucid Health'),
  person('kenji', 'Kevin Ahouansou', 'Arden Systems'),
  person('claire', 'Claire Dossa', 'Arden Systems'),
  person('mateo', 'Mateo Fernández', 'Oakmoor Foods'),
  person('hannah', 'Hanane Kpadé', 'Oakmoor Foods'),
  person('yusuf', 'Yacouba Diarra', 'Solent Marine'),
  person('grace', 'Grâce Wanou', 'Solent Marine'),
  person('ravi', 'Raoul Mensah', 'Lattice Works'),
  person('isla', 'Iris Mensah', 'Lattice Works'),
  person('tobias', 'Toussaint Badou', 'Quarry & Vale'),
  person('nadia', 'Nadia Padonou', 'Quarry & Vale'),
  person('owen', 'Ozias Hounkpè', 'Nokoué Health'),
  person('leila', 'Leïla Noudéhou', 'Juniper Legal'),
  person('felix', 'Félix Wassi', 'Atlas Robotics'),
  person('chloe', 'Chloé Mito', 'Cobalt Security'),
  person('samir', 'Samir Kouton', 'Halcyon Freight'),
  person('eva', 'Eva Noudogbé', 'Pellucid Health'),
  person('marcus', 'Marc Bio', 'Fernhill Logistics'),
  person('julia', 'Julia Roko', 'Kestrel Analytics'),
  person('leon', 'Léon Mensah', workspace.name),
];

/** How to get there, what to bring, how the place works: the facts a guest checks on the day. */
export const practical = [
  {
    label: 'Getting there',
    value:
      'Old Street station (Northern line) is a five-minute walk, exit 2. There is no parking at the studio.',
  },
  { label: 'What to bring', value: 'Photo ID for the front desk. Laptops are not needed.' },
  {
    label: 'Accessibility',
    value:
      'Step-free from the street, with a lift to every floor and an accessible toilet on each. Tell the hosts if you need anything else.',
  },
];

export type Answer = 'going' | 'maybe' | 'not-going';

export const ANSWERS: { value: Answer; label: string }[] = [
  { value: 'going', label: 'Going' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'not-going', label: 'Can’t go' },
];

export const DIETS = [
  { value: 'none', label: 'No dietary needs' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten free' },
  { value: 'dairy-free', label: 'Dairy free' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
];
