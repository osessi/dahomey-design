import type { Metadata } from "next";
import { connection } from "next/server";
import { checkoutUrl, createWaitlistFormStamp } from "@/lib/waitlist";
import { ProOffer } from "./pro-offer";

export const metadata: Metadata = {
  title: "Dahomey Pro",
  description:
    "Palette sur mesure, éléments Pro sélectionnés par l'auteur, mises à jour et support. Rejoins la liste d'attente.",
};

export default async function ProPage() {
  // Read the environment at request time, so keys added later take effect without a rebuild.
  await connection();
  return (
    <main className="mx-auto w-full max-w-[1216px] px-4 py-12 min-[560px]:px-6 min-[560px]:py-20">
      <ProOffer formStamp={createWaitlistFormStamp()} checkoutUrl={checkoutUrl()} />
    </main>
  );
}
