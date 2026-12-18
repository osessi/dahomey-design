"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "jar" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const JAR_3D_SRC = "https://design.dahomey.dev/3d/jar.glb";
export const JAR_3D_PICTURE = "https://design.dahomey.dev/3d/jar.png";

/** Canari, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Jar3D({ label = "Canari", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={JAR_3D_SRC} fallbackSrc={JAR_3D_PICTURE} label={label} {...props} />;
}
