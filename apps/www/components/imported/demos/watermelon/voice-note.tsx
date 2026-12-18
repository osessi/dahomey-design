"use client";

/**
 * Voice Note (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';
import { VoiceNote } from "@/registry/dahomey/watermelon/voice-note";

const App: React.FC = () => {
  const handleSend = (data: { duration: number; blob: Blob | null }) => {
    console.log('Voice note sent:', data);
  };

  return <VoiceNote onSend={handleSend} />;
};

export default App;
