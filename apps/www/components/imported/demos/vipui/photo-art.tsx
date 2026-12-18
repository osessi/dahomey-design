/**
 * vip/ui demo kit, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface Photo {
  id: string;
  name: string;
  alt: string;
  caption: string;
  src: string;
  width: number;
  height: number;
}

const photo = (id: string, name: string, alt: string, caption: string) => ({ id, name, alt, caption, src: `/demo-media/render-${id}.webp`, width: 1200, height: 900 });

export const photos: Photo[] = [
  photo("calabash", "Calabash", "A carved calabash on a plain ground.", "Carved calabash, studio light"),
  photo("djembe", "Djembe", "A djembe drum with its rope tension.", "Djembe, side light"),
  photo("mask", "Mask", "A wooden mask in soft light.", "Wooden mask, soft light"),
  photo("jar", "Jar", "A clay jar with a narrow neck.", "Clay jar, morning light"),
  photo("kora", "Kora", "A kora with its long neck and strings.", "Kora, studio light"),
  photo("stool", "Stool", "A carved wooden stool.", "Carved stool, evening light"),
];
