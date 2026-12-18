"use client";

/**
 * Send Money (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';
import { SendMoney } from "@/registry/dahomey/watermelon/send-money";
import type { Card } from "@/registry/dahomey/watermelon/send-money";

const SendMoneyDemo: React.FC = () => {
  const initialCards: Card[] = [
    { id: '1', last4: '6756', brand: 'visa' },
    { id: '2', last4: '4632', brand: 'mastercard' },
  ];

  const handleProceed = (data: any) => {
    console.log('Proceeding with:', data);
  };

  return <SendMoney cards={initialCards} onProceed={handleProceed} />;
};

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="send-money">
      <SendMoneyDemo />
    </ScopedLayoutGroup>
  );
}
