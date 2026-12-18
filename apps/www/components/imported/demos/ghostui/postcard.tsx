"use client";

/**
 * Postcard demo, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The postcard demo of Ghost UI's docs (apps/web/src/demos/ui/postcard.tsx), with a neutral French sender and
// Dahomey's own photos in place of the source's sample (a real person's story and third-party photos).
import { Postcard, type PostcardBackData, type PostcardFrontData } from "@/registry/dahomey/ghostui/ui/postcard";

const front: PostcardFrontData = {
  imageSrc: "/demo-media/photos/ganvie-mangrove.webp",
  imageAlt: "La mangrove au bord du lac Nokoué, à Ganvié",
  imageEffect: "vintage",
  quote: "Le lac se réveille avant nous.",
  caption: "ganvié, 6 h 30.",
};

const back: PostcardBackData = {
  header: <p>Bonjour de Ganvié,</p>,
  message: [
    "Nous avons pris la pirogue à l'aube, entre les maisons sur pilotis.",
    "Le marché flottant ouvre tôt : poisson, piment, ananas, tout passe de barque en barque.",
    "Ce soir, retour à Cotonou. Je t'apporte un panier tressé.",
  ],
  closing: "À très vite, Aïcha Bello",
  senderLocation: "Ganvié",
  senderDate: "8 déc. 2026",
  senderTime: "06:30",
  senderGmt: "GMT+1",
  receiverLocation: "Porto-Novo",
  stampSrc: "/demo-media/photos/abomey-bougainvillier.webp",
  stampAlt: "Bougainvillier en fleurs à Abomey",
};

export default function Preview() {
  return (
    <Postcard.Root>
      <Postcard.Front front={front} />
      <Postcard.Back back={back} />
      <Postcard.Switcher />
    </Postcard.Root>
  );
}
