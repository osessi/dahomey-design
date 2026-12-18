import { TypedEyebrow } from "@/components/dahomey/motion/typed-eyebrow";

export default function TypedEyebrowDemo() {
  return (
    <div className="grid w-full max-w-[440px] gap-3">
      <TypedEyebrow phrases={["Animations et transitions", "Respecte le mouvement réduit", "Installé en une commande"]} />
      <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">Une section qui s&apos;annonce.</p>
    </div>
  );
}
