"use client";

/**
 * CommandButton demo, from Evil Buttons (https://www.evilbuttons.com).
 * Evil Buttons by radiumcoders (Shadcn Labs). Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The shortcut button as its docs preview shows it: hold the keys to press it.
import { CommandButton } from "@/registry/dahomey/evilbuttons/command-button";

export default function CommandButtonDemo() {
  return <CommandButton shortcut="mod+s">Enregistrer</CommandButton>;
}
