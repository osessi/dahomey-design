import { describe, expect, it } from "vitest";
import { spreadAsChild } from "../../../../scripts/import-registry/lib/as-child.mjs";

describe("spreadAsChild", () => {
  it("writes JSX asChild attributes as spreads, bare or with a value", () => {
    expect(spreadAsChild('<Dialog.Close asChild>\n<X asChild className="a" />\n<Y asChild/>')).toBe('<Dialog.Close {...{ asChild: true }}>\n<X {...{ asChild: true }} className="a" />\n<Y {...{ asChild: true }}/>');
    expect(spreadAsChild("<Comp asChild={asChild} {...props}>")).toBe("<Comp {...{ asChild: asChild }} {...props}>");
    expect(spreadAsChild("<Comp asChild={open && { a: 1 }.a}>")).toBe("<Comp {...{ asChild: open && { a: 1 }.a }}>");
  });

  it("leaves props, destructuring and types alone", () => {
    const code = "type P = { asChild?: boolean };\nfunction B({ asChild = false, ...props }: P) {\n  const C = asChild ? Slot : \"button\";\n  return { asChild };\n}";
    expect(spreadAsChild(code)).toBe(code);
  });
});
