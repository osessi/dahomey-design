"use client";

/*
 * Chat — A MESSAGE GOES OUT. The bubble leaves toward the top right and comes back.
 *
 * The glyph is Phosphor's `chat-text` (MIT), regular weight, moved as one rigid object.
 */
import { ChatText } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const ChatTextIcon = gestureIcon(ChatText, { keyframes: { x: [0, 2, 0], y: [0, -2.5, 0] }, duration: 0.45 }, "ChatTextIcon");
