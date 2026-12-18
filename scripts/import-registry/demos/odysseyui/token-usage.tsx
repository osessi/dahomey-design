import { TokenUsage } from "@/registry/dahomey/odysseyui/ai/token-usage";

// Odyssey UI's docs demo.
export default function Preview() {
  return (
    <div className="flex w-full items-center justify-center p-8">
      <TokenUsage />
    </div>
  );
}
