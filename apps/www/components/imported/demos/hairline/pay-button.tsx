"use client";

/**
 * Pay button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PayButton } from "@/registry/dahomey/hairline/pay-button";
import "./_sounds";

import { stub } from "../stub";

const pay = stub();
const order = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PayButton
  amount={48}
  method={{ brand: "Visa", last4: "4242" }}
  onPay={() => pay(order)}
/>
    </div>
  );
}
