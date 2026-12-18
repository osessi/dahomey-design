/**
 * Image card, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils";

type Props = {
  imageUrl: string;
  alt: string;
  caption: string;
  className?: string;
};

export default function ImageCard({ imageUrl, alt, caption, className }: Props) {
  return (
    <figure
      className={cn(
        "w-[250px] min-w-0 max-w-full overflow-hidden rounded-[6px] border-2 border-foreground bg-primary font-medium shadow-[4px_4px_0_0_var(--foreground)]",
        className,
      )}
    >
      <img className="w-full aspect-4/3 object-cover" src={imageUrl} alt={alt} />
      <figcaption className="border-t-2 text-primary-foreground border-foreground p-4 wrap-anywhere">
        {caption}
      </figcaption>
    </figure>
  );
}
