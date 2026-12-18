"use client";

import { Link } from "@/i18n/navigation";
import { useActionState } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { confirmWaitlistAction } from "../actions";
import { CTA_SILVER } from "../styles";
import { INITIAL_CONFIRM_STATE } from "../waitlist-state";

type Problem = "invalid" | "expired" | "used" | "unavailable";

const PROBLEMS: Record<Problem, { title: string; text: string }> = {
  invalid: {
    title: "Ce lien n'est pas valide.",
    text: "Vérifie que tu as copié le lien en entier, ou inscris-toi à nouveau.",
  },
  expired: {
    title: "Ce lien a expiré.",
    text: "Les liens de confirmation sont valables 48 heures. Inscris-toi à nouveau pour en recevoir un autre.",
  },
  used: {
    title: "Ce lien a déjà servi.",
    text: "Chaque lien de confirmation ne fonctionne qu'une fois. Si tu t'es désinscrit depuis, réinscris-toi depuis la page Pro.",
  },
  unavailable: {
    title: "Inscriptions momentanément indisponibles.",
    text: "Réessaie un peu plus tard avec le même lien.",
  },
};

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("dahomey-silver grid w-full gap-4 rounded-[20px] bg-surface-1 px-6 py-8 min-[560px]:px-8", className)}>
      <p className="flex items-center gap-2.5 font-mono text-xs font-medium tracking-[.04em] text-muted-foreground uppercase">
        <FaSign sign={[1, 1, 2, 2, 2, 2, 1, 1]} size={17} className="text-primary" />
        Dahomey Pro
      </p>
      {children}
    </section>
  );
}

function ProblemView({ problem }: { problem: Problem }) {
  const { title, text } = PROBLEMS[problem];
  return (
    <Card>
      <h1 className="text-2xl leading-tight font-semibold tracking-[-.03em]">{title}</h1>
      <p className="text-[15px] text-muted-foreground">{text}</p>
      <Link href="/pro" className="text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-foreground">
        Retour à Dahomey Pro
      </Link>
    </Card>
  );
}

export function ConfirmPanel({ token, check }: { token: string; check: "ok" | Problem }) {
  const [state, action, pending] = useActionState(confirmWaitlistAction, INITIAL_CONFIRM_STATE);

  if (check !== "ok") return <ProblemView problem={check} />;
  if (state.status !== "idle" && state.status !== "ok") return <ProblemView problem={state.status} />;

  if (state.status === "ok") {
    return (
      <Card>
        <h1 className="flex items-center gap-3 text-2xl leading-tight font-semibold tracking-[-.03em]">
          <VerifiedBadge active size={26} />
          C&apos;est confirmé.
        </h1>
        <p role="status" className="text-[15px] text-muted-foreground">
          Tu seras parmi les premiers prévenus de l&apos;ouverture de Dahomey Pro.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <h1 className="text-2xl leading-tight font-semibold tracking-[-.03em]">Confirme ton inscription</h1>
      <p className="text-[15px] text-muted-foreground">
        Un dernier clic pour rejoindre la liste d&apos;attente de Dahomey Pro. Si tu n&apos;as rien demandé, ferme
        simplement cette page : rien ne sera enregistré comme inscription.
      </p>
      <form action={action}>
        <input type="hidden" name="token" value={token} />
        <Button type="submit" size="lg" loading={pending} loadingLabel="Confirmation" className={cn("h-11 rounded-[10px]", CTA_SILVER)}>
          Confirmer mon inscription
        </Button>
      </form>
    </Card>
  );
}
