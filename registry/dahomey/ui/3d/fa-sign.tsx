"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "fa-sign" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const FA_SIGN_3D_SRC = "https://design.dahomey.dev/3d/fa-sign.glb";
export const FA_SIGN_3D_PICTURE = "https://design.dahomey.dev/3d/fa-sign.png";

/** Signe du Fa, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function FaSign3D({ label = "Signe du Fa", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={FA_SIGN_3D_SRC} fallbackSrc={FA_SIGN_3D_PICTURE} label={label} {...props} />;
}
