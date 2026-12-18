"use client";

/**
 * CooldownButton demo, from Evil Buttons (https://www.evilbuttons.com).
 * Evil Buttons by radiumcoders (Shadcn Labs). Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The cooldown button as its docs preview shows it: click, then try to click again.
import { CooldownButton } from "@/registry/dahomey/evilbuttons/cooldown-button";

export default function CooldownButtonDemo() {
  return <CooldownButton>Envoyer</CooldownButton>;
}
