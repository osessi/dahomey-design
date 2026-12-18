/**
 * Desk Bot, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DeskBot } from "./desk-bot";

export default function DeskBotDemo() {
  return <DeskBot hue="sky" idleAfter={6000} name="Pip" />;
}
