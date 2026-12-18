"use client";

/**
 * Progressive Input Stack (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProgressiveInputStack } from "@/registry/dahomey/watermelon/progressive-input-stack";

const ProgressiveInputStackDemo = () => {
  return (
    <ProgressiveInputStack
      steps={[
        {
          id: 'name',
          label: 'Name',
          type: 'text',
          placeholder: "Friend's Name",
        },
        {
          id: 'email',
          label: 'Email',
          type: 'text',
          placeholder: "Friend's Email",
        },
        { id: 'reminder', label: 'Send a reminder in 5 days', type: 'toggle' },
      ]}
      initialData={{ name: '', email: '', reminder: false }}
      onSubmit={(data) => console.log('Submitted', data)}
    />
  );
};

export default ProgressiveInputStackDemo;
