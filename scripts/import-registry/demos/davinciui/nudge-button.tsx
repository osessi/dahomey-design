import { NudgeButton } from "@/registry/dahomey/davinciui/nudge-button";

// DavinciUI's preview: centred, theme-aware, no demo chrome.
export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden px-6" style={{ containerType: "inline-size" }}>
      <NudgeButton>ESSAYER</NudgeButton>
    </div>
  );
}
