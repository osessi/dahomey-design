'use client';

/**
 * Select, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { SelectContextValue } from './Select.types';

export const SelectContext = createContext<SelectContextValue>({});

export const useSelectContext = () => useContext(SelectContext);
