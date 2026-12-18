/**
 * Disabled Slider, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider } from "../../primitives/slider";

export default function SliderDisabledDemo() {
  return <Slider className="max-w-sm" defaultValue={[50]} disabled />;
}
