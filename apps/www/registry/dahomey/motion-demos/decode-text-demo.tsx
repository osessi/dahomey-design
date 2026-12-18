import { DecodeText } from "@/components/dahomey/motion/decode-text";

const LINES = [
  { label: "registre", value: "@dahomey/decode-text" },
  { label: "dépendance", value: "motion" },
  { label: "statut", value: "INSTALLÉ" },
];

export default function DecodeTextDemo() {
  return (
    <dl className="grid w-full max-w-[380px] gap-2 rounded-xl bg-muted p-4 text-sm">
      {LINES.map((line, i) => (
        <div key={line.label} className="flex items-baseline justify-between gap-4">
          <dt className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{line.label}</dt>
          <dd>
            <DecodeText text={line.value} duration={900 + i * 350} replayOnHover className={i === 2 ? "font-semibold" : undefined} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
