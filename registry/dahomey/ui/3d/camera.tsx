"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "camera" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const CAMERA_3D_SRC = "https://design.dahomey.dev/3d/camera.glb";
export const CAMERA_3D_PICTURE = "https://design.dahomey.dev/3d/camera.png";

/** Appareil photo, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Camera3D({ label = "Appareil photo", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={CAMERA_3D_SRC} fallbackSrc={CAMERA_3D_PICTURE} label={label} {...props} />;
}
