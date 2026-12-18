'use client';

/**
 * Motion, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { MotionProviderProps } from './Motion.types';

const MotionContext = createContext(true);

export const MotionProvider = ({ enabled = true, children }: MotionProviderProps) => (
  <MotionContext.Provider value={enabled}>{children}</MotionContext.Provider>
);

export const useDefaultMotion = (localValue?: boolean): boolean => {
  const inheritedValue = useContext(MotionContext);
  return localValue ?? inheritedValue;
};
