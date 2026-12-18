/**
 * Webhook Relay, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MailIcon, TruckIcon, WalletIcon } from "lucide-react";
import { WebhookRelay } from "./webhook-relay";

export default function WebhookRelayDemo() {
  return (
    <WebhookRelay
      description="Signed at the relay, retried with backoff, and logged until each endpoint answers 200."
      endpoints={[
        { name: "Fulfilment", path: "POST /hooks/orders", icon: TruckIcon },
        { name: "Ledger", path: "POST /v2/events", icon: WalletIcon },
        { name: "Email worker", path: "POST /notify", icon: MailIcon },
      ]}
      event="order.paid"
      failing={1}
      hue="indigo"
      source="orders-api"
      title="Every event, delivered"
    />
  );
}
