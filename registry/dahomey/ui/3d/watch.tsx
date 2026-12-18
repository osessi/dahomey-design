"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "watch" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const WATCH_3D_SRC = "https://design.dahomey.dev/3d/watch.glb";
export const WATCH_3D_PICTURE = "https://design.dahomey.dev/3d/watch.png";

/** Montre connectée, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Watch3D({ label = "Montre connectée", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={WATCH_3D_SRC} fallbackSrc={WATCH_3D_PICTURE} label={label} {...props} />;
}
