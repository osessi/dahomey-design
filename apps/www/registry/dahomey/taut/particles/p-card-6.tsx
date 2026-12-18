/**
 * p-card-6, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "../ui/button";
import {
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameFooter,
  CardFrameHeader,
  CardFramePanel,
  CardFrameTitle,
} from "../ui/card";

export default function Particle() {
  return (
    <CardFrame className="w-96">
      <CardFrameHeader>
        <CardFrameTitle>Notifications</CardFrameTitle>
        <CardFrameDescription>
          Choose how you want to be notified.
        </CardFrameDescription>
        <CardFrameAction>
          <Button size="xs" variant="outline">
            Reset
          </Button>
        </CardFrameAction>
      </CardFrameHeader>
      <CardFramePanel>
        <p className="text-muted-foreground text-sm">
          Receive product updates, weekly digests, and security alerts directly
          in your inbox.
        </p>
      </CardFramePanel>
      <CardFrameFooter>
        <span className="text-muted-foreground text-xs">
          Last updated just now
        </span>
        <Button size="xs">Save</Button>
      </CardFrameFooter>
    </CardFrame>
  );
}
