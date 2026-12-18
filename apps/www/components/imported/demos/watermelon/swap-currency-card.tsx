"use client";

/**
 * Swap Currency Card (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SwapCurrencyCard, type Currency } from "@/registry/dahomey/watermelon/swap-currency-card";

const DEMO_CURRENCIES: Currency[] = [
  { code: 'USD', countryCode: 'us', flag: '🇺🇸', rate: 1, name: 'US Dollar' },
  { code: 'EUR', countryCode: 'eu', flag: '🇪🇺', rate: 0.92, name: 'Euro' },
  { code: 'INR', countryCode: 'in', flag: '🇮🇳', rate: 83.12, name: 'Indian Rupee' },
  { code: 'GBP', countryCode: 'gb', flag: '🇬🇧', rate: 0.79, name: 'British Pound' },
  { code: 'JPY', countryCode: 'jp', flag: '🇯🇵', rate: 150.2, name: 'Japanese Yen' },
];

function SwapCurrencyCardDemo() {
  return <SwapCurrencyCard currencies={DEMO_CURRENCIES} defaultAmount="10" />;
}

export default SwapCurrencyCardDemo;
