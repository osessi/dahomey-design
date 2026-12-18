import { Allura, Caveat, Mrs_Saint_Delafield } from "next/font/google";
import { DocsChrome } from "@/components/site/docs-chrome";

// Handwriting fonts for typed signatures (SIL Open Font License 1.1), self-hosted by next/font.
const script = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], display: "swap" });
const pen = Allura({ weight: "400", subsets: ["latin"], display: "swap" });
const hand = Caveat({ weight: "500", subsets: ["latin"], display: "swap" });

/** The signature catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/signature">) {
  // On :root, so the signature dialogs (rendered at the end of body) see them too.
  const vars = `:root{--font-sign-script:${script.style.fontFamily};--font-sign-pen:${pen.style.fontFamily};--font-sign-hand:${hand.style.fontFamily}}`;
  return (
    <>
      <style href="dahomey-sign-fonts" precedence="default">
        {vars}
      </style>
      <DocsChrome>{children}</DocsChrome>
    </>
  );
}
