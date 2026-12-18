"use client";

/**
 * Message à jetons automatiques demo, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {AutoTokenField} from '@/registry/dahomey/reactaria/auto-token-field';

// The story « AutoTokenize »: its label and description, in French.
export default function Demo() {
  return (
    <AutoTokenField
      className="w-[400px] max-w-full"
      label="Message"
      description="Tapez un #mot-clé ou une @mention pour créer un jeton." />
  );
}