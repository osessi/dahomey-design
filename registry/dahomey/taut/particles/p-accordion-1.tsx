/**
 * p-accordion-1, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../ui/accordion";

export default function Particle() {
  const items = [
    {
      content:
        "This library combines shadcn UI patterns with tactile spring motion, corner morphing, and accessible Base UI primitives.",
      id: "1",
      title: "What is this library?",
    },
    {
      content:
        "Browse the components in the documentation and copy the code or install via shadcn CLI directly into your project.",
      id: "2",
      title: "How do I get started?",
    },
    {
      content:
        "Yes! Every component is built with accessible primitives, responsive tokens, and smooth spring physics.",
      id: "3",
      title: "Is it production ready and accessible?",
    },
  ];

  return (
    <Accordion className="w-full" defaultValue={["3"]}>
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
