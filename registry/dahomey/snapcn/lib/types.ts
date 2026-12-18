/**
 * snapcn UI Core, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface Step<S extends string = string> {
  at: number;
  state: S;
  duration?: number;
}
