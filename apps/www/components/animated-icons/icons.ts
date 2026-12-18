"use client";

/* Every icon of the animated family, by Phosphor name, for the catalogue and the item pages. */
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "@/registry/dahomey/ui/animated-icon/animated-icon";
import { BellIcon } from "@/registry/dahomey/ui/animated-icon/bell";
import { EnvelopeIcon } from "@/registry/dahomey/ui/animated-icon/envelope";
import { HouseIcon } from "@/registry/dahomey/ui/animated-icon/house";
import { GearIcon } from "@/registry/dahomey/ui/animated-icon/gear";
import { GlobeIcon } from "@/registry/dahomey/ui/animated-icon/globe";
import { MagnifyingGlassIcon } from "@/registry/dahomey/ui/animated-icon/magnifying-glass";
import { UsersThreeIcon } from "@/registry/dahomey/ui/animated-icon/users-three";
import { KanbanIcon } from "@/registry/dahomey/ui/animated-icon/kanban";
import { DatabaseIcon } from "@/registry/dahomey/ui/animated-icon/database";
import { BroadcastIcon } from "@/registry/dahomey/ui/animated-icon/broadcast";
import { ChartLineUpIcon } from "@/registry/dahomey/ui/animated-icon/chart-line-up";
import { CreditCardIcon } from "@/registry/dahomey/ui/animated-icon/credit-card";
import { SidebarSimpleIcon } from "@/registry/dahomey/ui/animated-icon/sidebar-simple";
import { PhoneIcon } from "@/registry/dahomey/ui/animated-icon/phone";
import { ChatTextIcon } from "@/registry/dahomey/ui/animated-icon/chat-text";
import { ChatsCircleIcon } from "@/registry/dahomey/ui/animated-icon/chats-circle";
import { EnvelopeSimpleIcon } from "@/registry/dahomey/ui/animated-icon/envelope-simple";
import { CalendarBlankIcon } from "@/registry/dahomey/ui/animated-icon/calendar-blank";
import { CalendarCheckIcon } from "@/registry/dahomey/ui/animated-icon/calendar-check";
import { ClockCounterClockwiseIcon } from "@/registry/dahomey/ui/animated-icon/clock-counter-clockwise";
import { BooksIcon } from "@/registry/dahomey/ui/animated-icon/books";
import { PlugsIcon } from "@/registry/dahomey/ui/animated-icon/plugs";
import { TargetIcon } from "@/registry/dahomey/ui/animated-icon/target";
import { StrategyIcon } from "@/registry/dahomey/ui/animated-icon/strategy";
import { HandshakeIcon } from "@/registry/dahomey/ui/animated-icon/handshake";
import { CursorClickIcon } from "@/registry/dahomey/ui/animated-icon/cursor-click";

export type AnimatedIconComponent = ForwardRefExoticComponent<AnimatedIconProps & RefAttributes<AnimatedIconHandle>>;

export const ANIMATED_ICONS: Record<string, AnimatedIconComponent> = {
  "bell": BellIcon,
  "envelope": EnvelopeIcon,
  "house": HouseIcon,
  "gear": GearIcon,
  "globe": GlobeIcon,
  "magnifying-glass": MagnifyingGlassIcon,
  "users-three": UsersThreeIcon,
  "kanban": KanbanIcon,
  "database": DatabaseIcon,
  "broadcast": BroadcastIcon,
  "chart-line-up": ChartLineUpIcon,
  "credit-card": CreditCardIcon,
  "sidebar-simple": SidebarSimpleIcon,
  "phone": PhoneIcon,
  "chat-text": ChatTextIcon,
  "chats-circle": ChatsCircleIcon,
  "envelope-simple": EnvelopeSimpleIcon,
  "calendar-blank": CalendarBlankIcon,
  "calendar-check": CalendarCheckIcon,
  "clock-counter-clockwise": ClockCounterClockwiseIcon,
  "books": BooksIcon,
  "plugs": PlugsIcon,
  "target": TargetIcon,
  "strategy": StrategyIcon,
  "handshake": HandshakeIcon,
  "cursor-click": CursorClickIcon,
};
