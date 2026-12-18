import type { CSSProperties } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { cn } from "@/lib/utils";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { BuyLink } from "./buy-link";
import { LayoutIcon, RefreshIcon } from "./icons";
import { PaletteTile } from "@/components/site/palette-tile";
import { WaitlistForm } from "./waitlist-form";

const FEATURES = [
  ["Palette sur mesure.", "Tes trois couleurs, appliquées à chaque composant que tu installes."],
  ["Éléments Pro.", "Blocs et composants sélectionnés par l'auteur, prêts à composer."],
  ["Mises à jour.", "Les nouveaux éléments Pro et les corrections, au fil des versions."],
  ["Support.", "Un contact direct avec l'auteur pour tes questions d'intégration."],
] as const;

const stagger = (i: number) => ({ "--dh-vb-delay": `${i * 110}ms` }) as CSSProperties;

type ProOfferProps = {
  /** Signed form stamp while the waitlist is open; null (a key is missing) shows a notice instead of the form. */
  formStamp: string | null;
  /** Stripe payment link. The "Acheter" button only shows when it is set. */
  checkoutUrl: string | null;
};

function ClosedNotice() {
  return (
    <div className="flex max-w-[460px] items-center gap-3.5 rounded-[10px] bg-surface-2 px-4 py-3.5">
      <FaSign sign={[1, 1, 2, 2, 2, 2, 1, 1]} size={22} className="text-primary" />
      <p className="grid gap-0.5 text-sm">
        <b className="font-medium">Inscriptions bientôt ouvertes</b>
        <span className="text-[13px] text-muted-foreground">
          En attendant, toute la base reste gratuite et sous licence MIT.
        </span>
      </p>
    </div>
  );
}

function BlocksTile() {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-2 p-4">
      <h3 className="flex items-center gap-2 text-[13.5px] font-semibold">
        <LayoutIcon className="size-4 text-primary" />
        Éléments Pro
      </h3>
      <div className="grid h-[118px] grid-cols-[1.4fr_1fr] gap-1.5" aria-hidden>
        <div className="grid content-start gap-[5px] rounded-[7px] bg-surface-3 p-2">
          <i className="block h-[9px] w-4/5 rounded-[3px] bg-foreground/70" />
          <i className="block h-[5px] w-[90%] rounded-[3px] bg-muted-foreground/45" />
          <i className="block h-[5px] w-3/5 rounded-[3px] bg-muted-foreground/45" />
          <i className="mt-1 block h-3 w-[44%] rounded-[4px] bg-primary transition-colors duration-400" />
        </div>
        <div className="grid grid-cols-2 gap-1.5 rounded-[7px] bg-surface-3 p-2">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className="block rounded-[4px] bg-foreground/6" />
          ))}
        </div>
      </div>
      <p className="text-[12.5px] text-muted-foreground">Blocs et composants choisis par l&apos;auteur.</p>
    </div>
  );
}

function UpdatesTile() {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-2 p-4">
      <h3 className="flex items-center gap-2 text-[13.5px] font-semibold">
        <RefreshIcon className="size-4 text-primary" />
        Mises à jour et support
      </h3>
      <ul className="grid h-[118px] content-center gap-2.5 rounded-[7px] bg-surface-3 px-3" aria-hidden>
        {["w-3/4", "w-1/2", "w-2/3"].map((width, i) => (
          <li key={width} className="flex items-center gap-2.5">
            <VerifiedBadge size={16} style={stagger(i + 1)} />
            <i className={cn("block h-[5px] rounded-[3px] bg-muted-foreground/45", width)} />
          </li>
        ))}
      </ul>
      <p className="text-[12.5px] text-muted-foreground">Nouveautés, corrections, et l&apos;auteur au bout du fil.</p>
    </div>
  );
}

/** The Pro offer: pitch, waitlist (or notice), and live tiles. */
export function ProOffer({ formStamp, checkoutUrl }: ProOfferProps) {
  return (
    <section
      aria-labelledby="pro-title"
      className="dahomey-silver grid gap-2 rounded-[20px] bg-surface-1 p-2 transition-colors duration-400 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
    >
      <div className="px-[18px] pt-6 pb-6 min-[560px]:px-[30px] min-[560px]:pt-[34px] min-[560px]:pb-[30px]">
        <p className="mb-3.5 flex items-center gap-2.5 font-mono text-xs font-medium tracking-[.04em] text-muted-foreground uppercase">
          <FaSign sign={[1, 1, 2, 2, 2, 2, 1, 1]} size={17} className="text-primary" />
          Dahomey Pro
        </p>
        <h1
          id="pro-title"
          className="max-w-[720px] text-[29px] leading-[1.05] font-semibold tracking-[-.04em] text-balance min-[560px]:text-4xl"
        >
          Ta marque, à l&apos;échelle de toute la bibliothèque.
        </h1>
        <p className="mt-3 mb-6 max-w-[620px] text-[15px] text-muted-foreground">
          La base reste gratuite et sous licence MIT. Pro ajoute ce qui fait gagner des semaines.
        </p>

        <ul aria-label="Ce que contient Pro" className="mb-7 grid gap-3">
          {FEATURES.map(([title, text], i) => (
            <li key={title} className="flex items-start gap-3 text-sm">
              <VerifiedBadge size={20} style={stagger(i)} />
              <span className="text-muted-foreground">
                <b className="font-medium text-foreground">{title}</b> {text}
              </span>
            </li>
          ))}
        </ul>

        {checkoutUrl && <BuyLink href={checkoutUrl} />}
        {formStamp ? <WaitlistForm stamp={formStamp} /> : <ClosedNotice />}
      </div>

      <div className="grid content-start gap-2 min-[560px]:grid-cols-2">
        {/* Keeps the outline h1 → h2 → h3 for the tiles' titles. */}
        <h2 className="sr-only">En détail</h2>
        <PaletteTile />
        <BlocksTile />
        <UpdatesTile />
      </div>
    </section>
  );
}
