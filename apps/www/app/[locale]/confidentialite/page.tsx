import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { AUTHOR_URL } from "@/lib/site/github";

export const metadata: Metadata = {
  title: "Confidentialité · Dahomey Design",
  description: "Ce que la liste d'attente de Dahomey Pro conserve, pourquoi, et comment te désinscrire.",
};


function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="text-lg font-semibold tracking-[-.02em]">{title}</h2>
      <div className="grid gap-2 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto grid w-full max-w-[680px] gap-10 px-4 py-16 min-[560px]:px-6 min-[560px]:py-20">
      <header className="grid gap-3">
        <p className="font-mono text-xs font-medium tracking-[.04em] text-muted-foreground uppercase">Dahomey Design</p>
        <h1 className="text-[32px] leading-[1.1] font-semibold tracking-[-.04em]">Confidentialité</h1>
        <p className="text-[15px] text-muted-foreground">
          Cette page concerne la liste d&apos;attente de{" "}
          <Link href="/pro" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            Dahomey Pro
          </Link>
          . Le reste du site ne collecte rien sur toi.
        </p>
      </header>

      <Section title="Ce qui est conservé">
        <p>
          Ton adresse e-mail, et rien d&apos;autre : ni nom, ni profil, ni pistage. Elle est enregistrée chez Resend, le
          service qui envoie les e-mails, avec un statut « non confirmée » tant que tu n&apos;as pas cliqué sur le
          bouton de confirmation.
        </p>
        <p>
          Pour bloquer les abus, des compteurs temporaires sont tenus chez Upstash (Redis). Ils ne contiennent ni ton
          adresse ni ton IP en clair, seulement une empreinte non réversible, et ils s&apos;effacent d&apos;eux-mêmes au
          bout de 24 heures au plus. Les liens de confirmation utilisés, et l&apos;heure de ta confirmation, sont gardés
          de la même façon, sous forme d&apos;empreinte, 48 heures au plus : ainsi un lien ne sert qu&apos;une fois et un
          ancien lien ne peut pas te réinscrire après une désinscription.
        </p>
      </Section>

      <Section title="Pourquoi">
        <p>
          Pour deux choses seulement : t&apos;envoyer l&apos;e-mail qui confirme que l&apos;adresse est bien la tienne,
          puis t&apos;annoncer l&apos;ouverture de Dahomey Pro. Ton adresse n&apos;est ni vendue, ni partagée, ni
          utilisée pour de la publicité.
        </p>
        <p>
          Sans confirmation, l&apos;adresse reste marquée « non confirmée ». Elle ne reçoit alors que des e-mails de
          confirmation, et seulement si quelqu&apos;un la saisit à nouveau dans le formulaire : au plus un par heure et
          trois par jour. Aucun autre e-mail.
        </p>
      </Section>

      <Section title="Combien de temps">
        <p>
          Une adresse confirmée est gardée tant que tu restes inscrit·e : jusqu&apos;à ta désinscription ou ta demande
          de suppression.
        </p>
        <p>
          Une adresse non confirmée n&apos;est pas effacée automatiquement : elle reste marquée « non confirmée » et ne
          reçoit rien d&apos;autre que les e-mails de confirmation décrits plus haut. Tu peux demander sa suppression à
          tout moment, elle est alors retirée entièrement de la liste.
        </p>
      </Section>

      <Section title="Te désinscrire">
        <p>
          Chaque e-mail d&apos;annonce contient un lien de désinscription. Tu peux aussi demander à tout moment que ton
          adresse soit supprimée : elle l&apos;est alors entièrement de la liste.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Pour toute question ou demande de suppression, écris-moi via mon{" "}
          <a
            href={AUTHOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            profil GitHub
          </a>
          .
        </p>
      </Section>

      <footer className="border-t border-border pt-6 text-[13px] text-muted-foreground">
        Dahomey Design, créé par Sêssi Olivier KAKPO. Dernière mise à jour : 2 décembre 2026.
      </footer>
    </main>
  );
}
