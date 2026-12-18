import { Link } from "@/i18n/navigation";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { ColorScales } from "@/components/themes/color-scales";
import { PaletteStudio } from "@/components/themes/palette-studio";
import { ThemeGallery } from "@/components/themes/theme-gallery";
import { TypographyGallery, TypographyTuner } from "@/components/typography/typography-studio";
import { CodeBlock } from "./code-block";

/** Elements of the guide pages: internal links stay client-side, code gets a copy button. */
export const mdxComponents: MDXComponents = {
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link href={href} {...props} />
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
    ),
  ThemeGallery,
  PaletteStudio,
  ColorScales,
  TypographyGallery,
  TypographyTuner,
  pre: (props: ComponentProps<"pre">) => <CodeBlock {...props} />,
  table: (props: ComponentProps<"table">) => (
    <div className="overflow-x-auto rounded-xl bg-surface-1 px-1">
      <table {...props} />
    </div>
  ),
};
