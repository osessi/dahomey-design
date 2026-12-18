"use client";

/**
 * Voice note demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a French voice clip from public/demo-media/voice (see THIRD_PARTY.md).
import { VoiceNote } from "@/registry/dahomey/hairline/voice-note";

export default function Demo() {
  return <VoiceNote src="/demo-media/voice/fr-homme-message.mp3" label="Message vocal de Koffi" unread />;
}
