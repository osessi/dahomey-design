"use client";

/**
 * Book demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Book from "@/registry/dahomey/smoothui/book";

const StripeDemo = () => (
  <div className="flex items-center justify-center p-8">
    <Book title="The art of smooth interfaces" />
  </div>
);

const SimpleDemo = () => (
  <div className="flex items-center justify-center p-8">
    <Book
      color="var(--brand-3)"
      textColor="white"
      title="Design Engineering Handbook"
      variant="simple"
    />
  </div>
);

const CustomColorDemo = () => (
  <div className="flex items-center justify-center p-8">
    <Book color="var(--destructive)" title="Building for the modern web" />
  </div>
);

export const demoScenes = {
  "Custom Color": CustomColorDemo,
  Features: StripeDemo,
  Simple: SimpleDemo,
  Stripe: StripeDemo,
};

export default function BookDemo() {
  return <StripeDemo />;
}
