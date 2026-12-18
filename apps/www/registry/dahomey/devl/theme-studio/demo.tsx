/**
 * Theme Studio, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThemeStudio } from "./theme-studio";

export default function ThemeStudioDemo() {
  return <ThemeStudio defaultValue={{ hue: 268, radius: 10, density: "cozy" }} />;
}
