"use client";

/**
 * Add Cash Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React, { useState } from 'react';
import { AddCashDisclosure } from "@/registry/dahomey/watermelon/add-cash-disclosure";

const App: React.FC = () => {
  const [balance, setBalance] = useState(34.00);

  const handleAddCash = (amount: number) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setBalance(prev => prev + amount);
        resolve();
      }, 2000);
    });
  };

  return (
        <AddCashDisclosure 
          initialBalance={balance}
          onConfirm={handleAddCash}
          cards={[
            { id: '1', last4: '6756', brand: 'VISA', isDefault: true },
            { id: '2', last4: '4632', brand: 'MASTERCARD', hasToggle: true }
          ]}
          presets={[50, 100, 300]}
/>
  );
};

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="add-cash-disclosure">
      <App />
    </ScopedLayoutGroup>
  );
}
