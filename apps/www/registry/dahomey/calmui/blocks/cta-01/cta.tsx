/**
 * CTA 01, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/dahomey/button";

const CTA = () => {
  return (
    <div className="px-0 py-20 sm:px-6">
      <div className="relative mx-auto max-w-5xl overflow-hidden sm:rounded-xl dark:border dark:border-border/80">
        <img
          alt=""
          className="absolute inset-0 size-full object-cover"
          src="/demo-media/calmui/ascii-art.webp"
        />

        <div className="relative isolate px-10 py-14 bg-black">
          <h2 className="font-medium text-4xl text-white tracking-tight sm:text-[2.6rem]">
            Step into something better
          </h2>
          <p className="mt-4 max-w-md text-lg text-white/85 md:text-xl/normal">
            Get seamless access to everything you need, right from your phone.
          </p>
          <Button
            className="mt-10 bg-white text-black ring-4 ring-white/30 hover:bg-white/90"
            size="lg"
          >
            Download Now <ArrowUpRight />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CTA;
