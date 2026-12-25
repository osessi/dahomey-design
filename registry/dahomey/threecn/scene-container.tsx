"use client"

/**
 * threecn, scene-container.tsx, from threecn (https://threecn.dev).
 * Copyright (c) 2026 Leonel Ngoya. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import {
  Canvas,
  useFrame,
  useThree,
  type RenderCallback,
} from "@react-three/fiber"
import { NeutralToneMapping } from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

import { cn } from "@/lib/utils"
import {
  useShadcnTheme,
  type ThemeMode,
} from "./hooks/use-shadcn-theme"

export type EnvironmentPreset = "studio" | "city" | "dawn" | "night"

type Light = { intensity: number; position: [number, number, number] }
type LightRig = { ambient: number; key: Light; fill: Light; rim: Light }

/**
 * Offline lighting rigs: nothing is fetched. The lights are white, so a scene
 * only shows the colors of your theme; the presets differ by strength and angle.
 */
const RIGS: Record<EnvironmentPreset, LightRig> = {
  studio: {
    ambient: 1.35,
    key: { intensity: 3.3, position: [5, 6, 5] },
    fill: { intensity: 1.2, position: [-6, 2, 4] },
    rim: { intensity: 2.1, position: [0, 4, -6] },
  },
  city: {
    ambient: 1.2,
    key: { intensity: 2.7, position: [4, 7, 4] },
    fill: { intensity: 1.35, position: [-5, 1, 5] },
    rim: { intensity: 1.8, position: [-2, 3, -6] },
  },
  dawn: {
    ambient: 1.05,
    key: { intensity: 3.0, position: [6, 4, 4] },
    fill: { intensity: 1.05, position: [-5, 2, 4] },
    rim: { intensity: 1.5, position: [0, 5, -5] },
  },
  night: {
    ambient: 0.9,
    key: { intensity: 2.4, position: [4, 5, 4] },
    fill: { intensity: 0.9, position: [-5, 1, 4] },
    rim: { intensity: 2.4, position: [-2, 3, -6] },
  },
}

function Rig({
  preset,
  fog,
  theme,
}: {
  preset: EnvironmentPreset
  fog: boolean
  theme: ThemeMode
}) {
  const { bgColor } = useShadcnTheme(theme)
  const rig = RIGS[preset]

  return (
    <>
      {fog ? <fog attach="fog" args={[bgColor.getHex(), 8, 24]} /> : null}
      <ambientLight intensity={rig.ambient} />
      <directionalLight
        intensity={rig.key.intensity}
        position={rig.key.position}
      />
      <directionalLight
        intensity={rig.fill.intensity}
        position={rig.fill.position}
      />
      <pointLight
        intensity={rig.rim.intensity * 12}
        position={rig.rim.position}
        distance={30}
      />
    </>
  )
}

/** Track whether an element is within `rootMargin` of the viewport. */
function useInView(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin: string
): boolean {
  const [inView, setInView] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      // No observer available: render eagerly rather than never mounting.
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[entries.length - 1].isIntersecting),
      { rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED)
      query.addEventListener("change", notify)
      return () => query.removeEventListener("change", notify)
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  )
}

function usePageVisible() {
  return React.useSyncExternalStore(
    (notify) => {
      document.addEventListener("visibilitychange", notify)
      return () => document.removeEventListener("visibilitychange", notify)
    },
    () => document.visibilityState === "visible",
    () => true
  )
}

let webgl: boolean | undefined
/** Whether this browser can open a WebGL 2 context (asked once, then released). */
function hasWebGL() {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2")
    webgl = gl !== null
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
  }
  return webgl
}

type Motion = { running: boolean; still: boolean }
const MotionContext = React.createContext<Motion>({
  running: true,
  still: false,
})

/**
 * `useFrame` for scenes inside a `SceneContainer`. Its clock only advances while
 * the scene is on screen, so nothing jumps when it comes back. Under
 * `prefers-reduced-motion`, the scene is moved once to a settled pose, `settle`
 * seconds in, reached in `steps` steps (simulations need several), then only
 * redrawn when its props or the theme change.
 */
export function useSceneFrame(
  callback: RenderCallback,
  steps = 1,
  settle = 2.4
) {
  const { running, still } = React.useContext(MotionContext)
  const invalidate = useThree((s) => s.invalidate)
  const time = React.useRef(0)
  const settled = React.useRef(false)
  const dirty = React.useRef(true)

  // Every render may bring new props or colors: draw them, even when paused.
  React.useEffect(() => {
    dirty.current = true
    invalidate()
  })

  useFrame((state, delta, frame) => {
    const play = (dt: number) => {
      time.current += dt
      const now = time.current
      const clock = { elapsedTime: now, getElapsedTime: () => now }
      callback({ ...state, clock: clock as typeof state.clock }, dt, frame)
    }
    if (!still) {
      play(running ? Math.min(delta, 0.1) : 0)
      return
    }
    if (!dirty.current) return
    dirty.current = false
    if (settled.current) {
      play(0)
      return
    }
    settled.current = true
    for (let i = 0; i < steps; i++) play(settle / steps)
  })
}

/**
 * Drag to orbit (rotate only). On touch screens a vertical swipe keeps scrolling
 * the page and a pinch keeps zooming it: only a sideways swipe turns the scene.
 */
export function DragToOrbit({
  minPolarAngle = 0,
  maxPolarAngle = Math.PI,
}: {
  minPolarAngle?: number
  maxPolarAngle?: number
}) {
  const { still } = React.useContext(MotionContext)
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  const invalidate = useThree((s) => s.invalidate)
  const controlsRef = React.useRef<OrbitControls | null>(null)

  React.useEffect(() => {
    const controls = new OrbitControls(camera, canvas)
    controls.enablePan = false
    controls.enableZoom = false
    controls.enableDamping = !still
    controls.dampingFactor = 0.1
    controls.minPolarAngle = minPolarAngle
    controls.maxPolarAngle = maxPolarAngle
    canvas.style.touchAction = "pan-y pinch-zoom"
    const redraw = () => invalidate()
    controls.addEventListener("change", redraw)
    controlsRef.current = controls
    return () => {
      controls.removeEventListener("change", redraw)
      controls.dispose()
      controlsRef.current = null
    }
  }, [camera, canvas, invalidate, still, minPolarAngle, maxPolarAngle])

  useFrame(() => {
    controlsRef.current?.update()
  }, -1)

  return null
}

export type SceneContainerProps = {
  className?: string
  /** What the scene shows, for people who cannot see it. Also the text shown without WebGL. */
  label?: string
  theme?: ThemeMode
  environment?: EnvironmentPreset
  fog?: boolean
  /** Camera position, defaults to a gentle 3/4 view. */
  camera?: [number, number, number]
  /** Vertical field of view. */
  fov?: number
  children?: React.ReactNode
  /** Rendered as an HTML overlay above the canvas (not inside the 3D scene). */
  overlay?: React.ReactNode
  /** Shown instead of the scene when WebGL is missing. Defaults to `label`. */
  fallback?: React.ReactNode
  /**
   * Drag to orbit the camera (rotate only — zoom and pan disabled). Defaults to
   * true. Set false if the scene provides its own controls.
   */
  orbit?: boolean
  /**
   * Mount the WebGL canvas only while it is near the viewport, and tear it down
   * once it scrolls away. Keeps a grid of many scenes from exhausting the
   * browser's WebGL context limit. Defaults to true. Set false for a scene that
   * must stay mounted (e.g. a persistent hero background); it still stops
   * drawing off screen.
   */
  lazy?: boolean
}

/** After this many lost contexts, the scene gives way to its fallback. */
const MAX_LOSSES = 3

/**
 * The canvas wrapper every threecn scene builds on. Sets up a transparent
 * canvas (so your CSS background shows through), capped DPR, a neutral
 * lighting rig and optional fog. The frame loop runs only while the scene is on
 * screen, in a visible tab, and motion is welcome.
 */
export function SceneContainer({
  className,
  label = "3D scene",
  theme = "auto",
  environment = "studio",
  fog = false,
  camera = [0, 0, 6],
  fov = 45,
  children,
  overlay,
  fallback,
  orbit = true,
  lazy = true,
}: SceneContainerProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const near = useInView(wrapRef, "300px")
  const onScreen = useInView(wrapRef, "0px")
  const pageVisible = usePageVisible()
  const still = useReducedMotion()
  const [losses, setLosses] = React.useState(0)

  // Once near, always client-side: WebGL can be asked for.
  const [reached, setReached] = React.useState(false)
  if (near && !reached) setReached(true)
  const supported = !reached || (hasWebGL() && losses < MAX_LOSSES)
  const active = reached && supported && (near || !lazy)
  const running = onScreen && pageVisible && !still
  const motion = React.useMemo(() => ({ running, still }), [running, still])

  return (
    <div ref={wrapRef} className={cn("relative h-full w-full", className)}>
      {supported ? (
        <div role="img" aria-label={label} className="absolute inset-0">
          {active ? (
            <Canvas
              key={losses}
              dpr={[1, 2]}
              frameloop={running ? "always" : "demand"}
              resize={{ offsetSize: true }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
                toneMapping: NeutralToneMapping,
              }}
              camera={{ position: camera, fov, near: 0.1, far: 100 }}
              onCreated={({ gl }) => {
                const canvas = gl.domElement
                // The browser took the context back (too many, or a GPU reset): start again.
                canvas.addEventListener("webglcontextlost", () => {
                  if (canvas.isConnected) setLosses((n) => n + 1)
                })
              }}
            >
              <MotionContext.Provider value={motion}>
                <Rig preset={environment} fog={fog} theme={theme} />
                <React.Suspense fallback={null}>{children}</React.Suspense>
                {orbit ? <DragToOrbit /> : null}
              </MotionContext.Provider>
            </Canvas>
          ) : null}
        </div>
      ) : (
        <div className="absolute inset-0 grid place-content-center rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
          {fallback ?? label}
        </div>
      )}
      {overlay ? (
        <div className="pointer-events-none absolute inset-0">{overlay}</div>
      ) : null}
    </div>
  )
}
