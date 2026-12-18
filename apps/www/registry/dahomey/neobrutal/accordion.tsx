"use client";

/**
 * Accordion, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props<string>) {
  return (
    <AccordionPrimitive.Root<string>
      data-slot="accordion"
      {...props}
      className={(state) =>
        cn("flex w-full flex-col", typeof className === "function" ? className(state) : className)
      }
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      {...props}
      className={(state) =>
        cn(
          "overflow-hidden rounded-[6px] border-2 border-b border-foreground shadow-[4px_4px_0_0_var(--foreground)]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        {...props}
        className={(state) =>
          cn(
            "group/accordion-trigger flex flex-1 items-center justify-between border-foreground bg-primary p-4 text-left text-base font-bold text-primary-foreground transition-all motion-reduce:transition-none focus-visible:ring-[3px] aria-disabled:pointer-events-none aria-disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 data-panel-open:rounded-b-none data-panel-open:border-b-2 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-5",
            typeof className === "function" ? className(state) : className,
          )
        }
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 transition-transform motion-reduce:transition-none duration-200 group-data-panel-open/accordion-trigger:rotate-180"
          aria-hidden="true"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      {...props}
      className={(state) =>
        cn(
          "h-(--accordion-panel-height) overflow-hidden rounded-b-[6px] bg-surface-1 text-sm font-medium transition-[height] motion-reduce:transition-none duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      <div className="p-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4">
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
