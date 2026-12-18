/**
 * Link as Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/dahomey/button";

const LinkAsButtonDemo = () => (
  <Button
    nativeButton={false}
    render={<a href="https://base-ui.com" rel="noreferrer" target="_blank" />}
  >
    Visit the docs <ArrowUpRightIcon data-icon="inline-end" />
  </Button>
);

export default LinkAsButtonDemo;
