/** What the mascot feels: its face, its body language and the little signs around it. */
export const MASCOT_MOODS = [
  "idle",
  "happy",
  "thinking",
  "sleepy",
  "surprised",
  "love",
  "sad",
  "excited",
  "waving",
  "grumpy",
] as const;
export type MascotMood = (typeof MASCOT_MOODS)[number];

/** Shader ids. 0–5 keep the free starter's ids (idle, thinking, love, celebrate → excited, error → grumpy, happy). */
export const MOOD_ID: Record<MascotMood, number> = {
  idle: 0,
  thinking: 1,
  love: 2,
  excited: 3,
  grumpy: 4,
  happy: 5,
  sleepy: 6,
  surprised: 7,
  sad: 8,
  waving: 9,
};

/** Surface the character is made of. */
export const MASCOT_MATERIALS = ["plush", "clay", "ceramic", "felt"] as const;
export type MascotMaterial = (typeof MASCOT_MATERIALS)[number];

/** Where the face sits on the character's front, in its local space (body about the origin, front +z). */
export interface MascotFace {
  /** Face centre height. */
  y: number;
  /** Half the distance between the eyes. */
  eyeX: number;
  /** Eye height above the face centre. */
  eyeY: number;
  /** Eye scale (1 = the starter's eyes). */
  eyeScale: number;
  /** Mouth height under the face centre (negative); `null`: no mouth (a trunk, a beak). */
  mouthY: number | null;
  /** Cheek offset from the centre. */
  cheekX: number;
  cheekY: number;
  /** The face shows on surfaces facing forward past this depth. */
  frontZ: number;
  /** Coloured irises around the pupils (owls). */
  iris?: boolean;
  /** A small nose above the mouth. */
  nose?: boolean;
  /** The face is drawn light, on a dark screen (robots). */
  screen?: boolean;
}

/**
 * A character: its shape and paint as GLSL, its face and its colours. The engine compiles one
 * program per character and material, on demand.
 *
 * `sdf` defines `float sdChar(vec3 p)`, a signed distance in local space that fits the unit frame
 * (x and y within ±0.95, the floor at y = −0.88). `paint` defines `vec4 charPaint(vec3 p)`:
 * x = light accent (belly, muzzle, inner ears), y = dark pattern (spots, seams), z = second colour,
 * w = bare skin (no fur on plush). Both may use the engine's primitives (`sdEllipsoid`,
 * `sdRoundCone`, `sdRoundBox`, `smin`, `smax`, `noise3`…) and `uTime`.
 */
export interface MascotCharacter {
  slug: string;
  name: string;
  /** What it is, in French (« Léopard »). */
  species: string;
  /** Default body colour and second colour (beak, shell, screen). */
  color: string;
  second: string;
  /** The material it is shown in by default. */
  material: MascotMaterial;
  face: MascotFace;
  /** Where the waving arm starts, right side, local space. */
  paw: [number, number, number];
  /** Radius of the bounding sphere around (0, −0.05, 0); 1.42 by default. */
  bound?: number;
  sdf: string;
  paint: string;
}
