/**
 * p-button-7, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MailIcon } from "lucide-react";
import { Button } from "../ui/button";

export default function Particle() {
  return (
    <Button>
      <MailIcon />
      Send email
    </Button>
  );
}
