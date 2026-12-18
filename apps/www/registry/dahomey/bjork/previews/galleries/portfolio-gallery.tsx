"use client";

/**
 * Portfolio gallery, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode, usePreviewSearchParam } from "../../use-preview-mode";
import { Images, Layers, MousePointer2 } from "lucide-react";
import { ComponentDemoShell } from "../demo-shell";
import { PortfolioGallery } from "../../galleries/portfolio-gallery";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("portfolio-gallery");

export default function PortfolioGalleryDemo() {
  const isPreview = usePreviewMode();
    const previewTone = usePreviewSearchParam("theme") === "light" ? "light" : "dark";
  const demo = (
    <div className="h-[620px] w-full overflow-hidden rounded-[12px]">
      <PortfolioGallery 
        title="Creative library"
        archiveButton={{
          text: "View archives",
          href: "/work"
        }}
        onImageClick={(index) => {
          console.log(`Clicked image ${index + 1}`);
        }}
        pauseOnHover={true}
        marqueeRepeat={3}
        tone={isPreview ? previewTone : undefined}
        thumbnailMode={isPreview}
      />
    </div>
  );

  if (isPreview) {
    return (
      <div className={previewTone === "light" ? "flex min-h-screen items-center justify-center overflow-hidden bg-[var(--surface-2)]" : "flex min-h-screen items-center justify-center overflow-hidden bg-[var(--card)]"}>
        <div className="w-[900px] scale-[0.62]">{demo}</div>
      </div>
    );
  }

  if (!item) return null;

  return (
    <ComponentDemoShell
      item={item}
      description="A layered image gallery with overlapping desktop cards, hover lift, and mobile marquee fallback. It works well for portfolio archives, visual libraries, and editorial image indexes."
      dependencies={["motion/react", "next/link", "clsx"]}
      interactionRows={[
        {
          icon: <Layers className="size-5" />,
          label: "Overlapping stack",
          value: "Images are staggered in depth with hover separation and z-index control.",
        },
        {
          icon: <Images className="size-5" />,
          label: "Responsive gallery",
          value: "Desktop uses the layered stack while mobile switches to marquee flow.",
        },
        {
          icon: <MousePointer2 className="size-5" />,
          label: "Image callbacks",
          value: "Each image click can be used to open lightboxes, archives, or project pages.",
        },
      ]}
      cliCommand="npx shadcn add @bjork-ui/portfolio-gallery"
      usageCode={`import { PortfolioGallery } from "../../galleries/portfolio-gallery";

export function Demo() {
  return <PortfolioGallery title="Creative library" />;
}`}
    >
      {demo}
    </ComponentDemoShell>
  );
}
