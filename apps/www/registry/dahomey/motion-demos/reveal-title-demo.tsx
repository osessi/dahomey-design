import { RevealTitle } from "@/components/dahomey/motion/reveal-title";

export default function RevealTitleDemo() {
  return (
    <RevealTitle
      as="p"
      lines={["Des interfaces", "qui bougent", "comme on les pense."]}
      className="text-[32px] leading-[1.05] font-light tracking-[-0.045em] sm:text-[36px]"
    />
  );
}
