"use client";

/**
 * RevealButton demo, from Evil Buttons (https://www.evilbuttons.com).
 * Evil Buttons by radiumcoders (Shadcn Labs). Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The reveal button as its docs preview shows it: hold to reveal a neutral sample key.
import { RevealButton } from "@/registry/dahomey/evilbuttons/reveal-button";

export default function RevealButtonDemo() {
  return <RevealButton secret="dh_cle_7Kq2Lm9xP4" maskedValue="dh_cle_•••••••" />;
}
