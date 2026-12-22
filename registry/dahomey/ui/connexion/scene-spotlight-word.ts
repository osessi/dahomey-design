/*
 * Particle scene: the lone figure under a beam of light, with a word of yours drawn in dots
 * between the beam and the halo. White label: pass your own word as `text` to the field or to
 * the auth layout ("TARMAC" until you do).
 */
import type { ParticleScene } from "./particle-core";
import { spotlightFigure } from "./scene-spotlight-figure";

export const spotlightWord: ParticleScene = { ...spotlightFigure, text: "TARMAC" };
