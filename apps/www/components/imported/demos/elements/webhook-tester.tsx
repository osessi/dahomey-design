"use client";

/**
 * Webhook Tester demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WebhookTester } from "@/registry/dahomey/elements/webhook-tester";

export default function WebhookTesterDemo() {
  return (
    <div className="w-full max-w-2xl p-4">
      <WebhookTester
        defaultUrl="https://httpbin.org/post"
        defaultMethod="POST"
        defaultHeaders={{ "Content-Type": "application/json" }}
        defaultBody={JSON.stringify({ message: "Hello, World!" }, null, 2)}
      />
    </div>
  );
}
