/**
 * editorcn demo kit, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { MentionItem } from "@/registry/dahomey/editorcn/extensions/mention";

const avatar = (name: string) => `/demo-media/avatars/${name}.webp`;

/** Neutral sample people for the previews (Dahomey's bot avatars). */
export const PEOPLE: MentionItem[] = [
  { avatar: avatar("bot-orb"), description: "Responsable des données", id: "1", label: "Aïcha Bello" },
  { avatar: avatar("bot-cube"), description: "Ingénieur sécurité", id: "2", label: "Koffi Mensah" },
  { avatar: avatar("bot-capsule"), description: "Équipe produit", id: "3", label: "Nadia Houngbo" },
  { avatar: avatar("bot-drone"), description: "Infrastructure", id: "4", label: "Romaric Dossou" },
  { avatar: avatar("bot-monitor"), description: "Applications mobiles", id: "5", label: "Fifamè Adjovi" },
];

export const searchPeople = (query: string) => PEOPLE.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()));

export const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

export const text = (value: string, mark?: string) => ({ marks: mark ? [{ type: mark }] : undefined, text: value, type: "text" });

export const doc = (...content: ReturnType<typeof text>[]) => ({ content: [{ content, type: "paragraph" }], type: "doc" });
