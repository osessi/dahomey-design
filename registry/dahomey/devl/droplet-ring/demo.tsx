/**
 * Droplet Ring, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  BellIcon,
  CalendarIcon,
  ChartColumnIcon,
  CreditCardIcon,
  FolderIcon,
  MailIcon,
  MessageCircleIcon,
  WebhookIcon,
} from "lucide-react";
import { DropletRing } from "./droplet-ring";

export default function DropletRingDemo() {
  return (
    <DropletRing
      apps={[
        { name: "Postbox", icon: MailIcon, hue: "sky" },
        { name: "Daybook", icon: CalendarIcon, hue: "rose" },
        { name: "Chatter", icon: MessageCircleIcon, hue: "emerald" },
        { name: "Tally", icon: CreditCardIcon, hue: "violet" },
        { name: "Signal", icon: BellIcon, hue: "amber" },
        { name: "Hooks", icon: WebhookIcon, hue: "indigo" },
        { name: "Drawer", icon: FolderIcon, hue: "orange" },
        { name: "Charts", icon: ChartColumnIcon, hue: "teal" },
      ]}
      label="Orbit connected to eight apps"
    />
  );
}
