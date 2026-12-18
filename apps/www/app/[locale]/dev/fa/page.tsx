import type { Metadata } from "next";
import { SIGN_COUNT, signFromIndex, signFromString, signToBits } from "@/registry/dahomey/lib/fa";
import { AvatarDu } from "@/registry/dahomey/ui/avatar-du";
import { FaLoader } from "@/registry/dahomey/ui/fa-loader";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";

export const metadata: Metadata = { title: "Fa · dev", robots: { index: false } };

const NAMES = [
  "Sêssi",
  "Afi",
  "Kossi",
  "Mawuli",
  "Yao",
  "Nadia",
  "Léa",
  "Codjo",
  "Fifamè",
  "Akossiwa",
  "Hounsou",
  "Ama",
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5">
      <h2 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  );
}

export default function FaDevPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-14 px-6 py-14">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Fa signs</h1>
        <p className="text-muted-foreground">FaLoader, AvatarDu and the 256 signs.</p>
      </header>

      <Section title="Fa Loader">
        <div className="flex flex-wrap items-center gap-10 rounded-xl bg-surface-1 p-10" data-testid="loaders">
          <FaLoader size="sm" />
          <FaLoader size="md" />
          <FaLoader size="lg" />
          <span className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
            <FaLoader size="sm" color="currentColor" label="Sending" />
            Sending
          </span>
          <span className="inline-flex h-9 items-center gap-2 rounded-md bg-surface-2 px-4 text-sm text-muted-foreground">
            <FaLoader size="sm" color="currentColor" sign={0b01101001} label="Syncing" />
            Syncing
          </span>
        </div>
      </Section>

      <Section title="Avatar Dù">
        <div className="grid gap-6 rounded-xl bg-surface-1 p-10">
          <div className="flex items-center gap-4">
            <AvatarDu seed="Sêssi" size="xl" />
            <div className="grid gap-1">
              <b className="text-lg font-semibold">Sêssi</b>
              <span className="font-mono text-xs text-muted-foreground">{signToBits(signFromString("Sêssi"))}</span>
            </div>
          </div>
          <ul className="flex flex-wrap gap-3">
            {NAMES.map((name) => (
              <li key={name} className="grid justify-items-center gap-1.5">
                <AvatarDu seed={name} size="lg" />
                <span className="text-xs text-muted-foreground">{name}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            {NAMES.slice(0, 6).map((name) => (
              <AvatarDu key={name} seed={name} size="md" initials />
            ))}
            {NAMES.slice(6).map((name) => (
              <AvatarDu key={name} seed={name} size="sm" />
            ))}
          </div>
        </div>
      </Section>

      <Section title={`All ${SIGN_COUNT} signs`}>
        <ol className="grid grid-cols-8 gap-1 sm:grid-cols-16">
          {Array.from({ length: SIGN_COUNT }, (_, i) => (
            <li
              key={i}
              title={`${i} · ${signToBits(signFromIndex(i))}`}
              className="grid aspect-square place-items-center rounded-md bg-surface-1 text-primary"
            >
              <FaSign sign={i} size={30} />
            </li>
          ))}
        </ol>
      </Section>
    </main>
  );
}
