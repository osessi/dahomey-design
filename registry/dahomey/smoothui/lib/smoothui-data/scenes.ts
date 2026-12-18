/**
 * Data, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { castAnimals, castPeople } from "./cast";

/** Dahomey renders shown in place of the source's pictures, and what each one shows. */
const DEMO_RENDERS = ["/demo-media/render-bell.webp","/demo-media/render-bot-android.webp","/demo-media/render-bot-blob.webp","/demo-media/render-bot-capsule.webp","/demo-media/render-bot-cube.webp","/demo-media/render-bot-drone.webp","/demo-media/render-bot-kinetic.webp","/demo-media/render-bot-monitor.webp","/demo-media/render-bot-orb.webp","/demo-media/render-bulb.webp","/demo-media/render-calabash.webp","/demo-media/render-camera.webp","/demo-media/render-controller.webp","/demo-media/render-cowrie.webp","/demo-media/render-cup.webp","/demo-media/render-djembe.webp","/demo-media/render-envelope.webp","/demo-media/render-fa-sign.webp","/demo-media/render-gift.webp","/demo-media/render-headphones.webp","/demo-media/render-hut.webp","/demo-media/render-jar.webp","/demo-media/render-kora.webp","/demo-media/render-laptop.webp","/demo-media/render-magnifier.webp","/demo-media/render-mask.webp","/demo-media/render-microphone.webp","/demo-media/render-mouse.webp","/demo-media/render-orb.webp","/demo-media/render-padlock.webp","/demo-media/render-plant.webp","/demo-media/render-rocket.webp","/demo-media/render-rosette.webp","/demo-media/render-smartphone.webp","/demo-media/render-speaker.webp","/demo-media/render-stool.webp","/demo-media/render-trophy.webp","/demo-media/render-watch.webp"];
const DEMO_ALTS: Record<string, string> = {"/demo-media/render-bell.webp":"Rendu 3D Dahomey : une cloche","/demo-media/render-bot-android.webp":"Rendu 3D Dahomey : un bot androïde","/demo-media/render-bot-blob.webp":"Rendu 3D Dahomey : un bot goutte","/demo-media/render-bot-capsule.webp":"Rendu 3D Dahomey : un bot capsule","/demo-media/render-bot-cube.webp":"Rendu 3D Dahomey : un bot cube","/demo-media/render-bot-drone.webp":"Rendu 3D Dahomey : un bot drone","/demo-media/render-bot-kinetic.webp":"Rendu 3D Dahomey : un bot cinétique","/demo-media/render-bot-monitor.webp":"Rendu 3D Dahomey : un bot écran","/demo-media/render-bot-orb.webp":"Rendu 3D Dahomey : un bot orbe","/demo-media/render-bulb.webp":"Rendu 3D Dahomey : une ampoule","/demo-media/render-calabash.webp":"Rendu 3D Dahomey : une calebasse","/demo-media/render-camera.webp":"Rendu 3D Dahomey : un appareil photo","/demo-media/render-controller.webp":"Rendu 3D Dahomey : une manette","/demo-media/render-cowrie.webp":"Rendu 3D Dahomey : un cauri","/demo-media/render-cup.webp":"Rendu 3D Dahomey : une tasse","/demo-media/render-djembe.webp":"Rendu 3D Dahomey : un djembé","/demo-media/render-envelope.webp":"Rendu 3D Dahomey : une enveloppe","/demo-media/render-fa-sign.webp":"Rendu 3D Dahomey : un signe du Fâ","/demo-media/render-gift.webp":"Rendu 3D Dahomey : un cadeau","/demo-media/render-headphones.webp":"Rendu 3D Dahomey : un casque audio","/demo-media/render-hut.webp":"Rendu 3D Dahomey : une case","/demo-media/render-jar.webp":"Rendu 3D Dahomey : une jarre","/demo-media/render-kora.webp":"Rendu 3D Dahomey : une kora","/demo-media/render-laptop.webp":"Rendu 3D Dahomey : un ordinateur portable","/demo-media/render-magnifier.webp":"Rendu 3D Dahomey : une loupe","/demo-media/render-mask.webp":"Rendu 3D Dahomey : un masque","/demo-media/render-microphone.webp":"Rendu 3D Dahomey : un microphone","/demo-media/render-mouse.webp":"Rendu 3D Dahomey : une souris","/demo-media/render-orb.webp":"Rendu 3D Dahomey : un orbe","/demo-media/render-padlock.webp":"Rendu 3D Dahomey : un cadenas","/demo-media/render-plant.webp":"Rendu 3D Dahomey : une plante en pot","/demo-media/render-rocket.webp":"Rendu 3D Dahomey : une fusée","/demo-media/render-rosette.webp":"Rendu 3D Dahomey : une rosette","/demo-media/render-smartphone.webp":"Rendu 3D Dahomey : un smartphone","/demo-media/render-speaker.webp":"Rendu 3D Dahomey : une enceinte","/demo-media/render-stool.webp":"Rendu 3D Dahomey : un tabouret","/demo-media/render-trophy.webp":"Rendu 3D Dahomey : un trophée","/demo-media/render-watch.webp":"Rendu 3D Dahomey : une montre"};

/**
 * Curated blurred, saturated, grain-rich demo backgrounds served from ImageKit.
 * Legacy IDs resolve through aliases, but never return retired source artwork.
 * Original registry and URLs are kept in docs/contributing/media-provenance/.
 * Request rendered dimensions with `?tr=w-640,f-auto`.
 */
const BASE = "/demo-media/render-bot-orb.webp";

export interface Scene {
  /** Descriptive, and usable verbatim as alt text. */
  alt: string;
  /** Slug, and the filename. Stable — safe to use as a React key. */
  id: string;
  /**
   * `photo` has a subject and wants to be seen; `abstract` is texture and is
   * safe to put type on top of. Pick by whether the image is the content or the
   * surface behind it.
   */
  kind: "photo" | "abstract";
  src: string;
  /** Optional editorial title for artwork. */
  title?: string;
  /** Roughly how bright the image is, for choosing overlay and text colour. */
  tone: "light" | "dark";
}

const scene = (
  id: string,
  alt: string,
  tone: Scene["tone"],
  kind: Scene["kind"]
): Scene => {
  const src = DEMO_RENDERS[[...id].reduce((h, c) => h + c.charCodeAt(0), 0) % DEMO_RENDERS.length];
  return { alt: DEMO_ALTS[src] ?? alt, id, kind, src, tone };
};

/** Approved Magnific backgrounds; retired sources live only in provenance files. */
export const approvedAbstracts: Scene[] = [
  scene(
    "amber-violet",
    "Amber and violet abstract color fields",
    "light",
    "abstract"
  ),
  scene(
    "cobalt-pink",
    "Cobalt blue and pink abstract color fields",
    "dark",
    "abstract"
  ),
  scene(
    "coral-lavender",
    "Coral and lavender abstract color fields",
    "light",
    "abstract"
  ),
  scene(
    "cyan-tangerine",
    "Cyan and tangerine abstract color fields",
    "light",
    "abstract"
  ),
  scene(
    "coral-cyan",
    "Coral and cyan heavily blurred color fields with fine grain",
    "light",
    "abstract"
  ),
  scene(
    "violet-tangerine",
    "Violet and tangerine heavily blurred color fields with fine grain",
    "dark",
    "abstract"
  ),
  scene(
    "teal-apricot",
    "Teal and apricot heavily blurred color fields with fine grain",
    "light",
    "abstract"
  ),
  scene(
    "plum-coral",
    "Plum and coral heavily blurred color fields with fine grain",
    "dark",
    "abstract"
  ),
  scene(
    "azure-apricot",
    "Azure and apricot softly blurred color fields with fine grain",
    "light",
    "abstract"
  ),
  scene(
    "sky-peach",
    "Sky blue and peach heavily blurred color fields with fine grain",
    "light",
    "abstract"
  ),
  scene(
    "fuchsia-cobalt",
    "Fuchsia and cobalt heavily blurred color fields with fine grain",
    "dark",
    "abstract"
  ),
  scene(
    "golden-coral",
    "Golden yellow and coral heavily blurred color fields with fine grain",
    "light",
    "abstract"
  ),
];

/** Legacy IDs are lookup-only aliases; retired artwork is archived in docs. */
export const sceneAliases: Record<string, string> = {
  "blue-ridge-night": "fuchsia-cobalt",
  "cloud-meadow": "sky-peach",
  "cobalt-fade": "cobalt-pink",
  "cyan-aurora": "teal-apricot",
  "dune-shadow": "golden-coral",
  "ember-drift": "plum-coral",
  "ember-drift-warm": "amber-violet",
  "ember-streaks": "amber-violet",
  "golden-ridge": "violet-tangerine",
  "lake-camp": "teal-apricot",
  "lilac-bloom": "coral-lavender",
  "linen-texture": "azure-apricot",
  "meadow-haze": "teal-apricot",
  "moonrise-valley": "plum-coral",
  "nebula-canyon": "fuchsia-cobalt",
  "pale-iridescence": "coral-lavender",
  "prism-meadow": "coral-cyan",
  "rust-peak": "golden-coral",
  "silk-waves": "sky-peach",
  "watercolor-grove": "azure-apricot",
};

export const scenes: Scene[] = approvedAbstracts;

/**
 * Card art, for demos where the component is a finish applied over a printed
 * face — holographic foil above all. The artwork carries the whole card, so a
 * demo needs no fake name, HP or rarity block built around it.
 */
const CARD_BASE = "/demo-media/render-bot-cube.webp";

export const cards: Scene[] = [
  {
    alt: "Rendu 3D Dahomey : une souris",
    id: "nymara",
    kind: "photo",
    src: "/demo-media/render-mouse.webp",
    title: "Nymara — Eclipse Guardian",
    tone: "dark",
  },
];

export const landscapes: Scene[] = [
  {
    alt: "Rendu 3D Dahomey : une ampoule",
    id: "volcanic-coast",
    kind: "photo",
    src: "/demo-media/render-bulb.webp",
    title: "Volcanic coast",
    tone: "dark",
  },
  {
    alt: "Rendu 3D Dahomey : une kora",
    id: "terracotta-dunes",
    kind: "photo",
    src: "/demo-media/render-kora.webp",
    title: "Terracotta dunes",
    tone: "dark",
  },
  {
    alt: "Rendu 3D Dahomey : un bot écran",
    id: "emerald-terraces",
    kind: "photo",
    src: "/demo-media/render-bot-monitor.webp",
    title: "Emerald terraces",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : un cadenas",
    id: "glacial-lagoon",
    kind: "photo",
    src: "/demo-media/render-padlock.webp",
    title: "Glacial lagoon",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : une jarre",
    id: "turquoise-canyon",
    kind: "photo",
    src: "/demo-media/render-jar.webp",
    title: "Turquoise canyon",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : une montre",
    id: "alpine-dawn",
    kind: "photo",
    src: "/demo-media/render-watch.webp",
    title: "Alpine dawn",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : un cadenas",
    id: "tidal-cove",
    kind: "photo",
    src: "/demo-media/render-padlock.webp",
    title: "Tidal cove",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : une montre",
    id: "emerald-forest",
    kind: "photo",
    src: "/demo-media/render-watch.webp",
    title: "Emerald forest",
    tone: "dark",
  },
];

export const events: Scene[] = [
  {
    alt: "Rendu 3D Dahomey : une manette",
    id: "open-air-cinema",
    kind: "photo",
    src: "/demo-media/render-controller.webp",
    title: "Open-Air Cinema",
    tone: "dark",
  },
  {
    alt: "Rendu 3D Dahomey : une case",
    id: "dawn-patrol",
    kind: "photo",
    src: "/demo-media/render-hut.webp",
    title: "Dawn Patrol",
    tone: "light",
  },
  {
    alt: "Rendu 3D Dahomey : un tabouret",
    id: "supper-club",
    kind: "photo",
    src: "/demo-media/render-stool.webp",
    title: "Supper Club",
    tone: "dark",
  },
  {
    alt: "Rendu 3D Dahomey : un signe du Fâ",
    id: "sunrise-yoga",
    kind: "photo",
    src: "/demo-media/render-fa-sign.webp",
    title: "Sunrise Yoga",
    tone: "dark",
  },
];

export const sceneById = (id: string): Scene | undefined =>
  scenes.find((item) => item.id === (sceneAliases[id] ?? id)) ??
  landscapes.find((item) => item.id === id) ??
  events.find((item) => item.id === id) ??
  cards.find((item) => item.id === id) ??
  castPeople.find((item) => item.id === id) ??
  castAnimals.find((item) => item.id === id);

/** Everything of one kind, for a demo that only wants photos or only texture. */
export const scenesOfKind = (kind: Scene["kind"]): Scene[] =>
  scenes.filter((item) => item.kind === kind);

/**
 * A stable slice, so a gallery renders the same images on every load rather
 * than a fresh random draw.
 */
export const someScenes = (count: number, offset = 0): Scene[] =>
  Array.from(
    { length: Math.min(count, scenes.length) },
    (_, index) => scenes[(offset + index) % scenes.length]
  );
