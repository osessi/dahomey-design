"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "envelope" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const ENVELOPE_3D_SRC = "https://design.dahomey.dev/3d/envelope.glb";
export const ENVELOPE_3D_PICTURE = "https://design.dahomey.dev/3d/envelope.png";

/** Enveloppe, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Envelope3D({ label = "Enveloppe", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={ENVELOPE_3D_SRC} fallbackSrc={ENVELOPE_3D_PICTURE} label={label} {...props} />;
}
