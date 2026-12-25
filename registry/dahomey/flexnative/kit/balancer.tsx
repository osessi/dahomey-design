/**
 * Balancer (Dahomey), from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";

/** Balanced line breaks: what react-wrap-balancer renders where text-wrap: balance is supported. */
export default function Balancer({ children }: { children?: ReactNode; ratio?: number; balance?: number }) {
  return <span style={{ display: "inline-block", verticalAlign: "top", textDecoration: "inherit", textWrap: "balance" }}>{children}</span>;
}
