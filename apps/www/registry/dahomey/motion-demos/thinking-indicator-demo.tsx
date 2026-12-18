import { ThinkingIndicator } from "@/components/dahomey/motion/thinking-indicator";

export default function ThinkingIndicatorDemo() {
  return (
    <div className="grid w-full max-w-[360px] gap-3">
      <p className="justify-self-end rounded-xl bg-primary px-3.5 py-2 text-sm text-primary-foreground">Quel thème pour un site de santé ?</p>
      <div className="justify-self-start rounded-xl bg-muted px-3.5 py-2.5">
        <ThinkingIndicator words={["Réflexion", "Lecture des thèmes", "Comparaison des contrastes", "Rédaction"]} />
      </div>
    </div>
  );
}
