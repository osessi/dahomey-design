/**
 * Not Found 05, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowLeftIcon, OctagonXIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/dahomey/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
        <OctagonXIcon className="size-6 text-muted-foreground" />
      </div>
      <h1 className="font-medium text-4xl tracking-tight">
        This page doesn&apos;t exist
      </h1>
      <Button className="mt-4" render={<Link href="/" />} variant="secondary">
        <ArrowLeftIcon />
        Go back home
      </Button>
    </div>
  );
}
