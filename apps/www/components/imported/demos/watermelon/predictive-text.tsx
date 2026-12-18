"use client";

/**
 * Predictive Text (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';
import { PredictiveText } from "@/registry/dahomey/watermelon/predictive-text";

const PredictiveTextDemo: React.FC = () => {
  const handleSend = (val: string) => {
    console.log('Sent message:', val);
  };

  return (
    <PredictiveText
      onSend={handleSend}
      placeholder="Try typing 'Sunny' or 'What'"
    />
  );
};

export default PredictiveTextDemo;
