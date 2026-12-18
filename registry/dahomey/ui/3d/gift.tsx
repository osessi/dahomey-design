"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "gift" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const GIFT_3D_SRC = "https://design.dahomey.dev/3d/gift.glb";
export const GIFT_3D_PICTURE = "https://design.dahomey.dev/3d/gift.png";

/** Cadeau, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Gift3D({ label = "Cadeau", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={GIFT_3D_SRC} fallbackSrc={GIFT_3D_PICTURE} label={label} {...props} />;
}
