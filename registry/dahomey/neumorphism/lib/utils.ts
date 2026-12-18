/**
 * Class name utility, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { twMerge, type ClassNameValue } from "tailwind-merge";

export type ClassValue = ClassNameValue;

export function cn(...inputs: ClassValue[]) {
  return twMerge(...inputs);
}

export function mergeClassName<State>(
  baseClassName: string,
  className: string | ((state: State) => string | undefined) | undefined,
) {
  return typeof className === "function"
    ? (state: State) => cn(baseClassName, className(state))
    : cn(baseClassName, className);
}
