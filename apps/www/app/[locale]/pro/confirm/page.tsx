import type { Metadata } from "next";
import { checkConfirmToken } from "@/lib/waitlist";
import { ConfirmPanel } from "./confirm-panel";

export const metadata: Metadata = {
  title: "Confirmer l'inscription · Dahomey Pro",
  robots: { index: false, follow: false },
  // The token is in the URL: never send it to another site.
  referrer: "no-referrer",
};

/**
 * GET only checks the token and shows a button: following the link changes
 * nothing, so mail scanners cannot confirm. The button POSTs the token.
 */
export default async function ConfirmPage({ searchParams }: PageProps<"/[locale]/pro/confirm">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  const check = checkConfirmToken(value);
  return (
    <main className="mx-auto grid min-h-[70vh] w-full max-w-[560px] place-items-center px-4 py-16">
      <ConfirmPanel token={value} check={check.ok ? "ok" : check.reason} />
    </main>
  );
}
