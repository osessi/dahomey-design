"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "orb" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const ORB_3D_SRC = "https://design.dahomey.dev/3d/orb.glb";
export const ORB_3D_PICTURE = "https://design.dahomey.dev/3d/orb.png";

/** Orbe Ifa, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Orb3D({ label = "Orbe Ifa", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={ORB_3D_SRC} fallbackSrc={ORB_3D_PICTURE} label={label} {...props} />;
}
