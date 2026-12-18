/**
 * Wallet, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Card shape and sample cards for WalletBlock. Kept out of the component file
// so it stays a components-only module (React Fast Refresh).

export interface WalletCardItem {
  id?: string;
  name: string;
  balance: string;
  currency?: string;
  gradientLight?: string;
  gradientDark?: string;
  textColorLight?: string;
  textColorDark?: string;
  subtextColorLight?: string;
  subtextColorDark?: string;
  hasChip?: boolean;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  tag?: string;
  issuer?: string;
  backSignatureLabel?: string;
  backSubtitle?: string;
  backNotice?: string;
}

// 3 authentic cards matching the reference design
export const DEFAULT_WALLET_CARDS: WalletCardItem[] = [
  {
    id: "card-1",
    name: "Pounds",
    balance: "€46,000.00",
    currency: "GBP",
    gradientLight: "bg-primary/70",
    gradientDark: "bg-primary/70",
    textColorLight: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    textColorDark: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    subtextColorLight: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]/80",
    subtextColorDark: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]/70",
    cardNumber: "•••• 9142",
    expiry: "08/29",
    cvv: "614",
    tag: "SAVINGS",
    issuer: "PINSTACK",
  },
  {
    id: "card-2",
    name: "Pounds",
    balance: "€46,000.00",
    currency: "GBP",
    gradientLight: "bg-brand-2",
    gradientDark: "bg-brand-2",
    textColorLight: "text-white",
    textColorDark: "text-white",
    subtextColorLight: "text-white/80",
    subtextColorDark: "text-white/70",
    cardNumber: "•••• 3058",
    expiry: "11/28",
    cvv: "832",
    tag: "CURRENT",
    issuer: "PINSTACK",
  },
  {
    id: "card-3",
    name: "Euros",
    balance: "€46,000.00",
    currency: "EUR",
    gradientLight: "bg-primary",
    gradientDark: "bg-primary",
    textColorLight: "text-white",
    textColorDark: "text-white",
    subtextColorLight: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]/12",
    subtextColorDark: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]/18",
    hasChip: true,
    cardNumber: "•••• 4829",
    expiry: "09/30",
    cvv: "429",
    tag: "PRIMARY",
    issuer: "PINSTACK",
  },
];
