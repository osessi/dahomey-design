import type { Metadata } from "next";
import { getItems } from "@/lib/registry";
import { IfaDemo } from "./ifa-demo";

export const metadata: Metadata = { title: "Ifa · dev", robots: { index: false } };

/** Development page: the « Demande à Ifa » panel and its triggers. */
export default function IfaDevPage() {
  return (
    <main className="mx-auto grid w-full max-w-3xl gap-12 px-6 py-14">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Demande à Ifa</h1>
        <p className="text-muted-foreground">Le panneau qui cherche dans la bibliothèque, ouvert depuis l’orbe.</p>
      </header>
      <IfaDemo items={getItems()} />
    </main>
  );
}
