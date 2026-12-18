/**
 * Checkout, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkout } from "./checkout";

export default function CheckoutDemo() {
  return <Checkout promoCodes={{ HEARTH10: 0.1 }} storeName="Hearth Goods" taxRate={0.0825} />;
}
