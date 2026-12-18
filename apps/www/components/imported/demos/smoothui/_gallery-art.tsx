/**
 * SmoothUI demo kit, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export const GALLERY_ART = {
  alpine: { alt: "Rendu 3D Dahomey : kora", src: "/demo-media/render-kora.webp" },
  canyon: { alt: "Rendu 3D Dahomey : djembe", src: "/demo-media/render-djembe.webp" },
  cinema: { alt: "Rendu 3D Dahomey : camera", src: "/demo-media/render-camera.webp" },
  coast: { alt: "Rendu 3D Dahomey : calabash", src: "/demo-media/render-calabash.webp" },
  cove: { alt: "Rendu 3D Dahomey : jar", src: "/demo-media/render-jar.webp" },
  dawn: { alt: "Rendu 3D Dahomey : mask", src: "/demo-media/render-mask.webp" },
  dunes: { alt: "Rendu 3D Dahomey : stool", src: "/demo-media/render-stool.webp" },
  estuary: { alt: "Rendu 3D Dahomey : plant", src: "/demo-media/render-plant.webp" },
  forest: { alt: "Rendu 3D Dahomey : hut", src: "/demo-media/render-hut.webp" },
  glacier: { alt: "Rendu 3D Dahomey : bot drone", src: "/demo-media/render-bot-drone.webp" },
  meadow: { alt: "Rendu 3D Dahomey : cowrie", src: "/demo-media/render-cowrie.webp" },
  river: { alt: "Rendu 3D Dahomey : bot orb", src: "/demo-media/render-bot-orb.webp" },
  supper: { alt: "Rendu 3D Dahomey : cup", src: "/demo-media/render-cup.webp" },
  terraces: { alt: "Rendu 3D Dahomey : bot android", src: "/demo-media/render-bot-android.webp" },
  terracotta: { alt: "Rendu 3D Dahomey : trophy", src: "/demo-media/render-trophy.webp" },
  wind: { alt: "Rendu 3D Dahomey : rocket", src: "/demo-media/render-rocket.webp" },
  yoga: { alt: "Rendu 3D Dahomey : headphones", src: "/demo-media/render-headphones.webp" },
} as const;

export type GalleryArtwork = keyof typeof GALLERY_ART;
