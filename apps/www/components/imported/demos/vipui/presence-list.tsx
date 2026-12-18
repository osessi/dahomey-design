"use client";

/**
 * Liste qui se réordonne demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronDown as CaretDownIcon, ChevronUp as CaretUpIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { PresenceList } from "@/registry/dahomey/vipui/ui/presence-list";

type Task = { id: string; title: string };

const plan: Task[] = [
  { id: "copy", title: "Review the homepage copy" },
  { id: "assets", title: "Export the brand assets" },
  { id: "update", title: "Send the client update" },
];

function PresenceListDemo() {
  const [items, setItems] = useState(plan);
  const controls = useRef(new Map<string, HTMLButtonElement>());

  const control = (key: string) => (node: HTMLButtonElement | null) => {
    if (node) controls.current.set(key, node);
    else controls.current.delete(key);
  };

  const move = (id: string, offset: number) => {
    const index = items.findIndex((item) => item.id === id);
    const target = index + offset;
    if (index < 0 || target < 0 || target >= items.length) return;

    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];

    if (target === 0) controls.current.get(`down-${id}`)?.focus();
    if (target === items.length - 1) controls.current.get(`up-${id}`)?.focus();
    setItems(next);
  };

  return (
    <div className="grid w-full max-w-sm gap-3">
      <PresenceList
        items={items}
        getKey={(item) => item.id}
        aria-label="Today's priorities"
      >
        {(item) => (
          <span className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 wrap-anywhere">{item.title}</span>
            <Button
              ref={control(`up-${item.id}`)}
              variant="ghost"
              iconOnly
              aria-label={`Move ${item.title} up`}
              isDisabled={items[0]?.id === item.id}
              onPress={() => move(item.id, -1)}
            >
              <CaretUpIcon size="1em" aria-hidden="true" />
            </Button>
            <Button
              ref={control(`down-${item.id}`)}
              variant="ghost"
              iconOnly
              aria-label={`Move ${item.title} down`}
              isDisabled={items[items.length - 1]?.id === item.id}
              onPress={() => move(item.id, 1)}
            >
              <CaretDownIcon size="1em" aria-hidden="true" />
            </Button>
          </span>
        )}
      </PresenceList>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Liste qui se réordonne</h2>
      <PresenceListDemo />
    </>
  );
}
