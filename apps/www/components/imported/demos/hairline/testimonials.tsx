"use client";

/**
 * Testimonials demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: avatars are Dahomey's 3D bots.
import { Testimonials } from "@/registry/dahomey/hairline/testimonials";

export default function Demo() {
  return (
    <div className="w-[520px] max-w-full">
      <Testimonials
        autoplay={5200}
        items={[
          { quote: "On dirait qu'on a engagé un studio.", name: "Awa Houngbo", role: "Fondatrice, Atelier Nokoué", avatar: "/demo-media/avatars/bot-orb.webp" },
          { quote: "Les thèmes suivent notre marque sans une ligne de CSS en plus.", name: "Koffi Mensah", role: "Développeur front", avatar: "/demo-media/avatars/bot-capsule.webp" },
          { quote: "Nos écrans ont enfin l'air d'aller ensemble.", name: "Sènan Adjovi", role: "Designer produit", avatar: "/demo-media/avatars/bot-cube.webp" },
        ]}
      />
    </div>
  );
}
