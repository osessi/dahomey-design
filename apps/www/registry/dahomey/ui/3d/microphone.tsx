"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "microphone" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const MICROPHONE_3D_SRC = "https://design.dahomey.dev/3d/microphone.glb";
export const MICROPHONE_3D_PICTURE = "https://design.dahomey.dev/3d/microphone.png";

/** Micro, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Microphone3D({ label = "Micro", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={MICROPHONE_3D_SRC} fallbackSrc={MICROPHONE_3D_PICTURE} label={label} {...props} />;
}
