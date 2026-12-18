import { StreamingText } from "@/components/dahomey/motion/streaming-text";

const ANSWER =
  "Pour animer une liste, enveloppe-la dans Stagger et chaque élément dans StaggerItem. Les éléments arrivent l'un après l'autre quand la liste entre dans l'écran, et tout s'affiche d'un coup si le mouvement réduit est demandé.";

export default function StreamingTextDemo() {
  return (
    <div className="grid w-full max-w-[440px] gap-3">
      <p className="justify-self-end rounded-xl bg-primary px-3.5 py-2 text-sm text-primary-foreground">Comment animer une liste ?</p>
      <p className="rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed">
        <StreamingText text={ANSWER} pace={55} delay={300} />
      </p>
    </div>
  );
}
