"use client";

/**
 * Elastic Slider demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ElasticSlider } from "@/registry/dahomey/uibrik/elastic-slider/elastic-slider";

export default function Preview() {
  return (
    <>
    <ElasticSlider
      label="Elastic Slider"
      defaultValue={40}
      min={0}
      max={100}
      width={320}
      onChange={(value) => {}}
    />
    </>
  );
}
