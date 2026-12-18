import type { Metadata } from "next";
import ButtonDemo from "@/registry/dahomey/examples/button-demo";
import CheckboxDemo from "@/registry/dahomey/examples/checkbox-demo";
import InputDemo from "@/registry/dahomey/examples/input-demo";
import LabelDemo from "@/registry/dahomey/examples/label-demo";
import RadioGroupDemo from "@/registry/dahomey/examples/radio-group-demo";
import SelectDemo from "@/registry/dahomey/examples/select-demo";
import SwitchDemo from "@/registry/dahomey/examples/switch-demo";
import TextareaDemo from "@/registry/dahomey/examples/textarea-demo";

export const metadata: Metadata = { title: "Form components · dev", robots: { index: false } };

const DEMOS = [
  ["button", ButtonDemo, "lg:col-span-2"],
  ["input", InputDemo, ""],
  ["textarea", TextareaDemo, ""],
  ["checkbox", CheckboxDemo, ""],
  ["radio-group", RadioGroupDemo, ""],
  ["switch", SwitchDemo, ""],
  ["select", SelectDemo, ""],
  ["label", LabelDemo, ""],
] as const;

function Board({ mode }: { mode: "dark" | "light" }) {
  return (
    <section data-theme={mode} className="grid gap-3 rounded-xl bg-background p-4 text-foreground">
      <h2 className="px-1 font-mono text-xs tracking-wider text-muted-foreground uppercase">{mode}</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {DEMOS.map(([name, Demo, span]) => (
          <div key={name} className={`relative grid min-h-56 place-items-center rounded-lg bg-surface-1 px-6 pt-10 pb-8 ${span}`}>
            <span className="absolute top-3 left-4 font-mono text-[11px] text-muted-foreground">{name}</span>
            <Demo />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Dev preview of the form components, dark and light side by side. */
export default function UiADevPage() {
  return (
    <main className="grid w-full gap-4 p-4 xl:grid-cols-2">
      <Board mode="dark" />
      <Board mode="light" />
    </main>
  );
}
