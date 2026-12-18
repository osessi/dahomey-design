"use client";

/**
 * Product Card demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ProductCard from "@/registry/dahomey/smoothui/product-card";
import { productImages } from "@/registry/dahomey/smoothui/lib/smoothui-data/products";

const [sneaker, headphones] = productImages;

const products = [
  {
    badge: "Sale",
    image: `${sneaker.src}?tr=w-600,h-600,f-auto`,
    originalPrice: 179,
    price: 129,
    rating: 4.5,
    title: sneaker.title,
  },
  {
    badge: "New",
    image: `${headphones.src}?tr=w-600,h-600,f-auto`,
    price: 89,
    rating: 5,
    title: headphones.title,
  },
];

export default function ProductCardDemo() {
  return (
    <div className="mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
      {products.map((product) => (
        <ProductCard key={product.title} onAddToCart={() => {}} {...product} />
      ))}
    </div>
  );
}
