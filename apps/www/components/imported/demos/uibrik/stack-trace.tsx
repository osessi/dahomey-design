"use client";

/**
 * Stack Trace demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StackTrace } from "@/registry/dahomey/uibrik/stack-trace/stack-trace";

const message = "Cannot read properties of undefined (reading 'amount')";

const frames = [
  {
    fn: "formatPrice",
    file: "src/lib/money.ts",
    line: 14,
    column: 22,
    source: {
      start: 10,
      lines: [
        "export function formatPrice(item: LineItem) {",
        "  const currency = item.currency ?? \"USD\";",
        "  const fmt = formatter(currency);",
        "",
        "  return fmt.format(item.price.amount / 100);",
        "}",
      ],
    },
  },
  {
    fn: "CartRow",
    file: "src/components/cart/cart-row.tsx",
    line: 31,
    column: 9,
    source: {
      start: 28,
      lines: ["  return (", "    <li className=\"row\">", "      <span>{item.name}</span>", "      <span>{formatPrice(item)}</span>", "    </li>", "  );"],
    },
  },
  // …6 more
];

const events = [3, 2, 4, 2, 1, 2, 3, 5, 4, 6, 8, 12, 9, 7, 14, 22, 31, 26, 18, 12, 9, 11, 7, 5];

export default function Preview() {
  return (
    <>
    <StackTrace
      type="TypeError"
      message={message}
      color="var(--destructive)"
      eventsLabel="24h"
      defaultOpen={false}
      defaultExpanded={false}
      width={460}
      frames={frames}
      events={events}
      users={214}
      tags={["Browser 131", "v2.4.1", "checkout"]}
    />
    </>
  );
}
