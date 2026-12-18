import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { AssistantDemo, IaDemo } from "@/components/ia/ia-demos";
import { IaShell } from "@/components/ia/ia-shell";
import { IA_ITEMS, IA_SECTIONS, iaHref } from "@/lib/ia/items";

export const metadata: Metadata = {
  title: "Assistant IA et voix",
  description:
    "Composeur IA, saisie vocale, enregistreur WAV, fil de discussion en flux, messagerie en trois volets, cartes et sélecteur d'agents, orbe vocal : des composants React pour tes interfaces d'IA.",
};

/** The section demos: one live piece per section, then its components. */
const SHOWCASE: Record<string, string[]> = {
  saisie: ["ai-composer"],
  voix: ["voice-input", "orb-voice"],
  conversation: ["chat-inbox"],
  agents: ["agent-card"],
};

export default function IaPage() {
  return (
    <IaShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Assistant IA et voix</h1>
        <p className="mt-2 text-muted-foreground">
          {IA_ITEMS.length} composants pour parler à une IA : saisir, dicter, enregistrer, lire une réponse qui arrive en flux, gérer des conversations et choisir son agent. La voix
          vient du vrai micro, l&apos;orbe d&apos;Ifa l&apos;écoute.
        </p>
      </header>

      <section id="demo" aria-labelledby="demo-title" className="mt-8 scroll-mt-24">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="demo-title" className="text-lg font-semibold tracking-[-0.02em]">
              L&apos;assistant
            </h2>
            <p className="text-[13px] text-muted-foreground">Essaie une suggestion, tape « / », joins un fichier, dicte avec le micro, arrête une réponse, change d&apos;agent.</p>
          </div>
          <Link href={iaHref("chat-thread")} className="shrink-0 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Le fil
          </Link>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4">
          <AssistantDemo />
        </div>
      </section>

      {IA_SECTIONS.map((s) => {
        const items = IA_ITEMS.filter((i) => i.section === s.id);
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <div className={SHOWCASE[s.id].length > 1 ? "mt-3 grid gap-3 xl:grid-cols-2" : "mt-3 grid gap-3"}>
              {SHOWCASE[s.id].map((slug) => (
                <div key={slug} className="min-w-0">
                  <IaDemo slug={slug} size="card" />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={iaHref(i.slug)}
                    className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                      {i.title}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.lead}</span>
                    <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </IaShell>
  );
}
