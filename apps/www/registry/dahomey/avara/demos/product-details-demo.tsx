"use client";

/**
 * Product Details, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import { ProductDetails, ProductDetailsVariant } from "../blocks/ProductDetailsBlock";

export default function ProductDetailsDemo({ variant = "color-sync-gallery" }: { variant?: ProductDetailsVariant }) {
  return <ProductDetails variant={variant} />;
}
