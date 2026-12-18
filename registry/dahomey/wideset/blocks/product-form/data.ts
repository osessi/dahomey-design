/**
 * Product form, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { BookUserIcon, ChartLineIcon, ChartPieIcon, CircleHelpIcon, CreditCardIcon, HandCoinsIcon, HouseIcon, InboxIcon, KeyRoundIcon, PlugIcon, SettingsIcon, TagIcon, UsersIcon } from "../../lib/icons";

/*
  A product being added to Lagune Studio's catalogue: a wall mount for the Lumen Display and the
  Lumen Hub it already sells (see Orders), in three sizes. It is half way: the details, three
  photos and the prices are in, nothing is saved yet. Today is 10 November 2026. The fields hold
  what was typed, as text; money is read from them into whole cents when a figure is needed.
*/

/** The product is Orbit; the workspace selling through it is Lagune Studio. */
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
  { id: 'customers', label: 'Customers', icon: BookUserIcon },
  { id: 'deals', label: 'Deals', icon: HandCoinsIcon },
  { id: 'catalogue', label: 'Catalogue', icon: TagIcon, activeIcon: TagIcon },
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

/** How the catalogue groups what Lagune Studio sells. */
export const categories = [
  { value: 'hardware', label: 'Hardware' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'licences', label: 'Licences' },
  { value: 'services', label: 'Services' },
];

/** Lagune Studio Ltd is a UK business: the VAT rate a sale carries. */
export const taxClasses = [
  { value: 'standard', label: 'Standard rate, 20%' },
  { value: 'reduced', label: 'Reduced rate, 5%' },
  { value: 'zero', label: 'Zero rate' },
  { value: 'exempt', label: 'Exempt' },
];

/** Where a published product can be bought. */
export const channels = [
  { id: 'store', label: 'Online store' },
  { id: 'quotes', label: 'Sales quotes' },
  { id: 'partners', label: 'Partner portal' },
];

/** The longest description the catalogue keeps. */
export const DESCRIPTION_LIMIT = 1000;
/** A product shows this many options at most, as most shops do. */
export const OPTION_LIMIT = 3;

export type Status = 'draft' | 'active';

/** A photo added to the product. Blocks ship no images, so it is known by its file name. */
export type Photo = { id: string; name: string };

/** A choice the buyer makes (Size) and the values it takes (S, M, L). */
export type ProductOption = { id: string; name: string; values: string[] };

/** What one variant sells for and how many are on the shelf, as typed. */
export type VariantFields = { price: string; stock: string };

export type ProductDraft = {
  name: string;
  /** One line under the name in lists. */
  summary: string;
  description: string;
  category: string;
  /** In order: the first is the cover. */
  photos: Photo[];
  price: string;
  compareAt: string;
  cost: string;
  taxClass: string;
  hasOptions: boolean;
  options: ProductOption[];
  /**
   * By variant key, the combination's options and values (`variantKey([['size', 'M'],
   * ['colour', 'Black']])`), as typed: two combinations never share an entry, even when their
   * names read alike. See `variantFields` for one not in here.
   */
  variants: Record<string, VariantFields>;
  sku: string;
  stock: string;
  trackStock: boolean;
  /** The ids of the channels it is sold in. */
  channels: string[];
};

export const initialDraft: ProductDraft = {
  name: 'Lumen Wall Mount',
  summary: 'Tilting wall mount for the Lumen Display and Lumen Hub.',
  description:
    'A steel mount that holds a Lumen Display or a Lumen Hub flat against the wall or tilted down by up to 15 degrees, so the camera above it sees the whole table. Cables run inside the arm and out of sight. Fixings for brick, concrete and plasterboard walls are in the box, with a paper template to drill by.\n\nS fits screens up to 32 inches, M up to 55 and L up to 75.',
  category: 'accessories',
  photos: [
    { id: 'front', name: 'mount-front.jpg' },
    { id: 'side', name: 'mount-side.jpg' },
    { id: 'room', name: 'mount-in-room.jpg' },
  ],
  price: '149.00',
  compareAt: '',
  cost: '62.00',
  taxClass: 'standard',
  hasOptions: true,
  options: [{ id: 'size', name: 'Size', values: ['S', 'M', 'L'] }],
  variants: {
    [variantKey([['size', 'S']])]: { price: '129.00', stock: '24' },
    [variantKey([['size', 'M']])]: { price: '149.00', stock: '40' },
    [variantKey([['size', 'L']])]: { price: '179.00', stock: '12' },
  },
  sku: 'LS-MNT-01',
  stock: '',
  trackStock: true,
  channels: ['store', 'quotes'],
};

/** One option's value in a combination: the option's id, then the value. */
export type VariantPart = [optionId: string, value: string];

/**
 * A combination's identity: each option's id with its value, in option order, never its display
 * name. The ids keep "S" of a Colour apart from "S" of a removed Size.
 */
export function variantKey(parts: VariantPart[]) {
  return JSON.stringify(parts);
}

/** One combination of option values: its key for the draft, its name for people. */
export type Variant = { key: string; name: string; parts: VariantPart[] };

/**
 * The variants the options make: every combination of their values, in order ("S / Black",
 * "S / White", "M / Black"…). An option with no values yet adds nothing.
 */
export function variantsOf(options: ProductOption[]): Variant[] {
  return options
    .filter((option) => option.values.length > 0)
    .reduce<VariantPart[][]>(
      (combos, option) =>
        combos.length === 0
          ? option.values.map((value) => [[option.id, value]])
          : combos.flatMap((combo) =>
              option.values.map((value): VariantPart[] => [...combo, [option.id, value]]),
            ),
      [],
    )
    .map((parts) => ({
      key: variantKey(parts),
      name: parts.map(([, value]) => value).join(' / '),
      parts,
    }));
}

/**
 * A variant's price and stock: what was typed for it; else, for a new combination, the price of
 * the nearest variant it grew from ("S / Black / Steel" from "S / Black", else from "S") or the
 * product's, and no stock yet.
 */
export function variantFields(draft: ProductDraft, variant: Variant): VariantFields {
  const typed = draft.variants[variant.key];
  if (typed) return typed;
  for (let length = variant.parts.length - 1; length > 0; length -= 1) {
    const parent = draft.variants[variantKey(variant.parts.slice(0, length))];
    if (parent) return { price: parent.price, stock: '' };
  }
  return { price: draft.price, stock: '' };
}
