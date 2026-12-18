import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { SignShell } from "@/components/sign/sign-shell";
import { SignStage } from "@/components/sign/sign-stage";
import { SignStudioLazy } from "@/components/sign/sign-studio-lazy";
import { SIGN_COMPONENTS, SIGN_FAMILIES, SIGN_FAMILY_LABELS } from "@/lib/sign/meta";

export const metadata: Metadata = {
  title: "Signature et émargement",
  description:
    "Signature électronique dans le navigateur : pad de signature, visionneuse PDF, placement des champs, destinataires, parcours de signature, suivi, tamponnage PDF, feuille d'émargement, carte QR et vérification de document.",
};

/** The demo shown at the head of each family. */
const SHOWCASE: Record<string, { slug: string; height: number }[]> = {
  signature: [{ slug: "signature-pad", height: 460 }],
  documents: [{ slug: "envelope-status", height: 520 }],
  emargement: [{ slug: "attendance-sheet", height: 560 }],
  verification: [{ slug: "document-verify", height: 360 }],
};

export default function SignaturePage() {
  return (
    <SignShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Signature et émargement</h1>
        <p className="mt-2 text-muted-foreground">
          {SIGN_COMPONENTS.length} composants pour faire signer un document de bout en bout, sans serveur : placer les champs, guider chaque signataire, suivre l&apos;envoi,
          inscrire les signatures dans le PDF. Et pour les formations, la feuille d&apos;émargement, son QR code et la vérification publique des attestations.
        </p>
      </header>

      <section id="demo" aria-labelledby="demo-title" className="mt-8 scroll-mt-24">
        <div className="mb-3">
          <h2 id="demo-title" className="text-lg font-semibold tracking-[-0.02em]">
            De bout en bout
          </h2>
          <p className="text-[13px] text-muted-foreground">Ouvrez le document d&apos;exemple ou le vôtre, placez les champs, signez pour chaque destinataire, téléchargez le PDF signé.</p>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid="signature-demo">
          <SignStudioLazy />
        </div>
      </section>

      {SIGN_FAMILIES.map((f) => {
        const items = SIGN_COMPONENTS.filter((i) => i.family === f);
        return (
          <section key={f} id={f} aria-labelledby={`${f}-title`} className="mt-14 scroll-mt-24" data-testid={`sign-section-${f}`}>
            <h2 id={`${f}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {SIGN_FAMILY_LABELS[f]}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <div className="mt-3 grid gap-3">
              {SHOWCASE[f].map((s) => (
                <SignStage key={s.slug} slug={s.slug} minHeight={s.height} />
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/signature/${i.slug}`}
                    className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                      {i.title}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.summary}</span>
                    <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </SignShell>
  );
}
