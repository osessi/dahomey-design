"use client"

/**
 * Metaballs, from threecn (https://threecn.dev).
 * Copyright (c) 2026 Leonel Ngoya. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import * as THREE from "three"
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js"

import {
  SceneContainer,
  useSceneFrame,
  type SceneContainerProps,
} from "./scene-container"
import {
  useShadcnTheme,
  type ThemeMode,
} from "./hooks/use-shadcn-theme"

type BlobSeed = {
  ax: number
  ay: number
  az: number
  px: number
  py: number
  pz: number
}

function seedBlobs(count: number): BlobSeed[] {
  return Array.from({ length: count }, () => ({
    ax: 0.7 + Math.random() * 0.7,
    ay: 0.7 + Math.random() * 0.7,
    az: 0.7 + Math.random() * 0.7,
    px: Math.random() * Math.PI * 2,
    py: Math.random() * Math.PI * 2,
    pz: Math.random() * Math.PI * 2,
  }))
}

function Blobs({
  blobs,
  speed,
  resolution,
  roughness,
  theme,
}: {
  blobs: number
  speed: number
  resolution: number
  roughness: number
  theme: ThemeMode
}) {
  const { primaryColor } = useShadcnTheme(theme)
  const seeds = React.useMemo(() => seedBlobs(blobs), [blobs])

  const surface = React.useMemo(
    () =>
      new MarchingCubes(
        resolution,
        new THREE.MeshStandardMaterial(),
        false,
        false,
        60000
      ),
    [resolution]
  )
  React.useEffect(() => () => surface.geometry.dispose(), [surface])

  // The field spans [0, 1] on each axis: balls must stay well inside it, or
  // the blobs clip flat against its walls.
  const AMP = 0.26

  useSceneFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed
    surface.reset()
    for (const s of seeds) {
      surface.addBall(
        0.5 + Math.sin(t * s.ax + s.px) * AMP,
        0.5 + Math.cos(t * s.ay + s.py) * AMP,
        0.5 + Math.sin(t * s.az + s.pz) * AMP,
        0.5,
        12
      )
    }
    surface.update()
  })

  return (
    <primitive object={surface} scale={2.6}>
      <meshStandardMaterial
        color={primaryColor}
        roughness={roughness}
        metalness={0.25}
      />
    </primitive>
  )
}

export type MetaballsProps = {
  /** Number of blobs. */
  blobs?: number
  /** Animation speed multiplier. */
  speed?: number
  /** Marching-cubes grid resolution (higher = smoother, heavier). */
  resolution?: number
  /** Surface roughness (0–1). */
  roughness?: number
  /** What the scene shows, for people who cannot see it. */
  label?: string
  className?: string
  theme?: ThemeMode
  environment?: SceneContainerProps["environment"]
}

/**
 * A lava-lamp of liquid metaballs that merge and split as they orbit each
 * other, surfaced with marching cubes and tinted with `--primary`.
 */
export function Metaballs({
  blobs = 6,
  speed = 1,
  resolution = 44,
  roughness = 0.18,
  label = "Liquid blobs merging and splitting.",
  className,
  theme = "auto",
  environment = "studio",
}: MetaballsProps) {
  return (
    <SceneContainer
      className={className}
      label={label}
      theme={theme}
      environment={environment}
      camera={[0, 0, 6.2]}
      fov={40}
    >
      <Blobs
        blobs={blobs}
        speed={speed}
        resolution={resolution}
        roughness={roughness}
        theme={theme}
      />
    </SceneContainer>
  )
}
