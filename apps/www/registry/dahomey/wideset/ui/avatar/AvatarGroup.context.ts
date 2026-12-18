'use client';

/**
 * Avatar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { AvatarGroupContextType } from './Avatar.types';

export const AvatarGroupContext = createContext<AvatarGroupContextType | undefined>(undefined);

export const useAvatarGroupContext = () => useContext(AvatarGroupContext);
