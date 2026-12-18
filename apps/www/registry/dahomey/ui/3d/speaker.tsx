"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "speaker" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const SPEAKER_3D_SRC = "https://design.dahomey.dev/3d/speaker.glb";
export const SPEAKER_3D_PICTURE = "https://design.dahomey.dev/3d/speaker.png";

/** Enceinte, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Speaker3D({ label = "Enceinte", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={SPEAKER_3D_SRC} fallbackSrc={SPEAKER_3D_PICTURE} label={label} {...props} />;
}
