"use client";

/**
 * Drawer demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { Button } from "@/registry/dahomey/neobrutal/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/dahomey/neobrutal/drawer";

export default function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="grid justify-items-center gap-3">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger render={<Button />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-[300px]">
            <DrawerHeader>
              <DrawerTitle>Submit this preview action?</DrawerTitle>
              <DrawerDescription>This demo records a local action only.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter className="grid grid-cols-2">
              <Button
                type="button"
                variant="noShadow"
                onClick={() => {
                  setMessage("Demo action submitted locally.");
                  setOpen(false);
                }}
              >
                Submit demo
              </Button>
              <DrawerClose
                render={
                  <Button
                    type="button"
                    className="bg-surface-1 text-foreground"
                    variant="noShadow"
                  />
                }
              >
                Cancel
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
      <output className="block min-h-5 text-sm" aria-live="polite">
        {message}
      </output>
    </div>
  );
}
