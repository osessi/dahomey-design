"use client";

/**
 * Contact Form Teletype demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContactFormTeletype } from "@/registry/dahomey/helpmarq/contact-form-teletype";

export default function ContactFormTeletypeDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / contact-form-teletype</p>
      <ContactFormTeletype className="max-w-sm" />
    </div>
  );
}
