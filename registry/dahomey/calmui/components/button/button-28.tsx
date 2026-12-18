/**
 * Button with Icon, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRightIcon, DownloadIcon, MailIcon } from "lucide-react";
import { Button } from "@/components/dahomey/button";

const ButtonWithIconDemo = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button>
      <MailIcon data-icon="inline-start" /> Login with Email
    </Button>
    <Button variant="outline">
      <DownloadIcon data-icon="inline-start" /> Download
    </Button>
    <Button variant="secondary">
      Continue <ArrowRightIcon data-icon="inline-end" />
    </Button>
  </div>
);

export default ButtonWithIconDemo;
