"use client"

/**
 * Phyllotaxis, from threecn (https://threecn.dev).
 * Copyright (c) 2026 Leonel Ngoya. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import * as THREE from "three"

import {
  SceneContainer,
  useSceneFrame,
  type SceneContainerProps,
} from "./scene-container"
import {
  useShadcnTheme,
  type ThemeMode,
} from "./hooks/use-shadcn-theme"

// The golden angle (137.5°) — the divergence angle sunflowers, pinecones and
// succulents use to pack seeds without gaps.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

function Bloom({
  count,
  speed,
  spread,
  theme,
}: {
  count: number
  speed: number
  spread: number
  theme: ThemeMode
}) {
  const { primaryColor } = useShadcnTheme(theme)
  const meshRef = React.useRef<THREE.InstancedMesh>(null)
  const groupRef = React.useRef<THREE.Group>(null)
  const dummy = React.useMemo(() => new THREE.Object3D(), [])

  // Fixed polar layout per seed (angle + normalized radius), computed once.
  const seeds = React.useMemo(() => {
    const arr = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      arr[i * 2] = i * GOLDEN_ANGLE
      arr[i * 2 + 1] = Math.sqrt(i / count) // 0 at center → 1 at rim
    }
    return arr
  }, [count])

  useSceneFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    const t = clock.getElapsedTime() * speed

    for (let i = 0; i < count; i++) {
      const angle = seeds[i * 2]
      const rN = seeds[i * 2 + 1]
      const radius = rN * spread
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      // The whole disc breathes; outer petals lift a touch more.
      const y = Math.sin(t * 1.4 - rN * 6) * 0.25 * (0.4 + rN)

      dummy.position.set(x, y, z)
      // Petals tilt outward and face the sky, scaling down toward the rim.
      dummy.rotation.set(Math.PI / 2 - rN * 0.9, -angle, 0)
      const s = 0.12 + (1 - rN) * 0.16
      dummy.scale.set(s, s * 2.2, s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)

      mesh.setColorAt(i, primaryColor)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

    if (groupRef.current) groupRef.current.rotation.y = t * 0.15
  })

  return (
    <group ref={groupRef}>
      <instancedMesh
        key={count}
        ref={meshRef}
        args={[undefined, undefined, count]}
      >
        {/* A slim cone reads as a petal. */}
        <coneGeometry args={[0.5, 1, 5]} />
        <meshStandardMaterial roughness={0.35} metalness={0.2} />
      </instancedMesh>
    </group>
  )
}

export type PhyllotaxisProps = {
  /** Number of petals laid out on the spiral. */
  count?: number
  /** Breathing and rotation speed multiplier. */
  speed?: number
  /** Radius of the bloom. */
  spread?: number
  /** What the scene shows, for people who cannot see it. */
  label?: string
  className?: string
  theme?: ThemeMode
  environment?: SceneContainerProps["environment"]
}

/**
 * A phyllotactic bloom: hundreds of instanced petals placed by the golden angle,
 * the way a sunflower packs its seeds. The disc breathes and slowly turns,
 * in `--primary` — one draw call.
 */
export function Phyllotaxis({
  count = 520,
  speed = 1,
  spread = 3.2,
  label = "A spiral bloom of petals gently rippling.",
  className,
  theme = "auto",
  environment = "dawn",
}: PhyllotaxisProps) {
  return (
    <SceneContainer
      className={className}
      label={label}
      theme={theme}
      environment={environment}
      camera={[0, 5.2, 6.8]}
      fov={38}
    >
      <Bloom count={count} speed={speed} spread={spread} theme={theme} />
    </SceneContainer>
  )
}
