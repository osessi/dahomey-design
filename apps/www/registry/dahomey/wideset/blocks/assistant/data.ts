/**
 * Assistant, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { BookUserIcon, ChartLineIcon, ChartPieIcon, CircleHelpIcon, CreditCardIcon, HandCoinsIcon, HouseIcon, InboxIcon, KeyRoundIcon, PlugIcon, SettingsIcon, UsersIcon } from "../../lib/icons";
import type { AvatarColor } from '../../ui/avatar/Avatar.colors';

/*
  Tuesday 10 November 2026, early afternoon. Mariam has the Halcyon Freight renewal open after this
  morning's call and asks Orbit's assistant about it. The facts are the ones the inbox, chat and
  home blocks tell: Irène Sagbo needs the revised quote by noon tomorrow for her finance
  committee on Thursday at 10:00; two years at 8 percent under list, 12 dispatcher seats from
  January 1, their $1,800 onboarding fee waived after Tidjani's margin check and Pélagie's approval.
  On the call Irène said she can countersign on Friday, so the deal can close on November 13.
*/

/** The product is Orbit; the workspace using it is Lagune Studio. */
export const product = { name: 'Orbit' };
export const workspace = { name: 'Lagune Studio', initials: 'LS' };
export const account = { name: 'Mariam Ouédraogo', email: 'mariam@lagunestudio.example', initials: 'MO' };

/** "Now" on the page (local time): the afternoon after the call. */
export const NOW = '2026-11-10T14:40';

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
  { id: 'customers', label: 'Customers', icon: BookUserIcon },
  { id: 'deals', label: 'Deals', icon: HandCoinsIcon, activeIcon: HandCoinsIcon },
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

export type Person = { name: string; initials: string; color: AvatarColor };

export const mariam: Person = { name: account.name, initials: account.initials, color: 'orange' };
const irene: Person = { name: 'Irène Sagbo', initials: 'IS', color: 'teal' };
const pelagie: Person = { name: 'Pélagie Rabo', initials: 'PR', color: 'purple' };
const tidjani: Person = { name: 'Tidjani Bello', initials: 'TB', color: 'green' };

export type NextStep = { id: string; title: string; /** Calendar day. */ due: string };

export type Activity = {
  id: string;
  kind: 'call' | 'email' | 'note' | 'change';
  actor: Person;
  /** What they did, read after the actor's name. */
  action: string;
  /** Local date and time. */
  at: string;
};

export type Deal = {
  id: string;
  name: string;
  customer: string;
  contact: Person;
  stage: string;
  amount: number;
  /** Calendar day. */
  closeDate: string;
  owner: Person;
  /** What the deal is: the terms the quote carries and who decides. */
  facts: { label: string; value: string }[];
  nextSteps: NextStep[];
  /** Newest first. */
  activity: Activity[];
};

/** The deal as the page opens, before the assistant's change. */
export const deal: Deal = {
  id: 'halcyon-renewal',
  name: 'Halcyon Freight renewal',
  customer: 'Halcyon Freight',
  contact: irene,
  stage: 'Negotiation',
  amount: 24_000,
  closeDate: '2026-11-30',
  owner: mariam,
  facts: [
    { label: 'Term', value: 'Two years, from January 1, 2027' },
    { label: 'Seats', value: '120, plus 12 dispatcher seats from January 1' },
    { label: 'Price', value: '8% under list, approved by Pélagie Rabo' },
    { label: 'Onboarding fee', value: 'Waived for the new seats ($1,800)' },
    { label: 'Decision', value: 'Finance committee, Nov 12 at 10:00 AM' },
  ],
  nextSteps: [{ id: 'quote', title: 'Send the revised quote to Irène', due: '2026-11-11' }],
  activity: [
    {
      id: 'call',
      kind: 'call',
      actor: mariam,
      action: 'logged the renewal call with Irène Sagbo and Dorcas Wémè',
      at: '2026-11-10T11:46',
    },
    {
      id: 'approval',
      kind: 'note',
      actor: pelagie,
      action: 'approved waiving the onboarding fee',
      at: '2026-11-10T08:58',
    },
    {
      id: 'email',
      kind: 'email',
      actor: irene,
      action: 'wrote about the revised quote for the 2027 renewal',
      at: '2026-11-10T08:47',
    },
    {
      id: 'margin',
      kind: 'note',
      actor: tidjani,
      action: 'added the margin check for both scenarios',
      at: '2026-11-10T08:31',
    },
  ],
};

export type Source = {
  id: string;
  kind: 'email' | 'call' | 'note';
  /** Short, as the chip reads: whose and when. */
  label: string;
  href: string;
};

const sources = {
  email: {
    id: 'email',
    kind: 'email',
    label: 'Irène’s e-mail, Nov 10',
    href: '#inbox/halcyon-quote',
  },
  call: {
    id: 'call',
    kind: 'call',
    label: 'Renewal call, Nov 10',
    href: '#recordings/halcyon-renewal-call',
  },
  note: {
    id: 'note',
    kind: 'note',
    label: 'Tidjani’s margin note',
    href: '#deals/halcyon-renewal/notes/margin',
  },
} satisfies Record<string, Source>;

/** One field the assistant proposes to change: from what (none for a new entry) to what. */
export type FieldChange = { field: string; from?: string; to: string };

export type Change = {
  fields: FieldChange[];
  status: 'pending' | 'applied' | 'discarded';
};

export type Turn =
  | { id: string; role: 'user'; text: string }
  | {
      id: string;
      role: 'assistant';
      text: string;
      sources?: Source[];
      change?: Change;
      rating?: 'up' | 'down';
      /** Stopped before the answer was complete. */
      stopped?: boolean;
    };

/** The step the change adds, as it lands on the deal. */
export const proposedStep: NextStep = {
  id: 'committee',
  title: 'Call Irène after the finance committee',
  due: '2026-11-12',
};
export const proposedCloseDate = '2026-11-13';

/**
 * The conversation as the page opens: one answer read, one change waiting. Short enough that
 * every message shows whole above the composer at 1440×960.
 */
export const conversation: Turn[] = [
  { id: 'q1', role: 'user', text: 'Where does the Halcyon renewal stand?' },
  {
    id: 'a1',
    role: 'assistant',
    text: 'Irène needs the revised quote by noon tomorrow for Thursday’s finance committee. It is ready to go, with the $1,800 onboarding fee waived.',
    sources: [sources.email, sources.call],
    rating: 'up',
  },
  { id: 'q2', role: 'user', text: 'Update the close date and add the next step' },
  {
    id: 'a2',
    role: 'assistant',
    text: 'Irène said she can countersign on Friday if the committee approves on Thursday, so the deal can close on November 13. Here is the change:',
    sources: [sources.call],
    change: {
      status: 'pending',
      fields: [
        { field: 'Close date', from: 'Nov 30, 2026', to: 'Nov 13, 2026' },
        { field: 'Next step', to: `${proposedStep.title}, Nov 12` },
      ],
    },
  },
];

/** Three short prompts above the composer when the conversation is empty or has ended. */
export const suggestions = ['Summarise the call', 'Draft a reply', 'What is left?'];

/** What the assistant answers, by prompt; anything else gets `fallback`. */
export const answers: Record<string, { text: string; sources: Source[] }> = {
  'Summarise the call': {
    text: 'Irène and Dorcas confirmed the terms in the revised quote: two years at 8% under list, 12 dispatcher seats from January 1, and no onboarding fee for them. Dorcas asked for the new seats to be ready in December so the dispatchers can train first, and Josué said that works.\n\nIngrid takes the quote to the finance committee on Thursday at 10:00.',
    sources: [sources.call],
  },
  'Draft a reply': {
    text: 'Here is a draft:\n\nHi Irène, thank you for the call this morning. The revised quote is attached: two years at 8% under list, the 12 dispatcher seats from January 1, and no onboarding fee for them. We will open the new seats on December 1 so Dorcas’s team can train first. I will call you after the committee on Thursday.\n\nBest, Mariam',
    sources: [sources.email, sources.call],
  },
  'What is left?': {
    text: 'Two things. The revised quote has not gone out yet, and Irène needs it by noon tomorrow. The December setup for the new seats also needs a date from Josué before the quote says so.',
    sources: [sources.email, sources.call],
  },
};

export const fallback = {
  text: 'I answer from this deal’s e-mails, calls and notes, and I can propose changes to its fields. I found nothing on that in this deal yet.',
  sources: [] as Source[],
};
