"use client";

/**
 * Convert demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Convert } from "@/registry/dahomey/hairline/convert";
import "./_sounds";

import { stub } from "../stub";

const fetchQuote = stub();
const executeConversion = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Convert
  assets={[
    { code: "USD", name: "US Dollar", symbol: "$", balance: 4850 },
    { code: "EUR", name: "Euro", symbol: "€", balance: 1240.5 },
  ]}
  getQuote={(from, to, amount) => fetchQuote(from, to, amount)}
  onConvert={(quote) => executeConversion(quote)}
/>
    </div>
  );
}
