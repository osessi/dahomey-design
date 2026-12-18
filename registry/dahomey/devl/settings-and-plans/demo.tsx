/**
 * Settings & Plans, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SettingsAndPlans } from "./settings-and-plans";

export default function SettingsAndPlansDemo() {
  return (
    <SettingsAndPlans
      card={{ brand: "Visa", last4: "4417", expires: "09/28", holder: "Ada Lindqvist", email: "billing@ridgeline.app" }}
      renewsOn="Nov 14"
      workspace={{ name: "Ridgeline", slug: "ridgeline", region: "eu-central" }}
    />
  );
}
