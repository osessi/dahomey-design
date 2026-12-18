"use client";

/**
 * Morphing Button (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';
import { MorphingButton } from "@/registry/dahomey/watermelon/morphing-button";

const MorphingButtonDemo: React.FC = () => {
  const handleNotify = (email: string) => {
    console.log('Notification requested for:', email);
    alert(`Success! You'll be notified at ${email}`);
  };

  return <MorphingButton buttonText="Notify Me" onSubmit={handleNotify} />;
};

export default MorphingButtonDemo;
