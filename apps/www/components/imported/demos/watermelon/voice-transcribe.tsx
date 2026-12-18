'use client';

/**
 * Voice Transcribe (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TranscribeVoiceMessage } from "@/registry/dahomey/watermelon/voice-transcribe";

export default function VoiceMessageDemo() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center bg-transparent transition-colors duration-500">
      <TranscribeVoiceMessage
        duration={5}
        transcription="Hey! Just brewed a fresh cup of coffee. Would you like to have some? I'm sure you'll love this."
      />
    </div>
  );
}
