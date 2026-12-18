"use client";

/**
 * Accordion demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/dahomey/neobrutal/accordion";

const questions = [
  {
    value: "source",
    question: "Do I own the installed source?",
    answer:
      "Yes. The CLI copies the component files into your application so you can edit them directly.",
  },
  {
    value: "theme",
    question: "Can I change the visual style?",
    answer:
      "Use a preset or adjust the shared color, radius, type, and shadow tokens for your product.",
  },
  {
    value: "framework",
    question: "Does it work outside its starter app?",
    answer: "Yes. The registry is verified in fresh web and desktop projects.",
  },
];

export default function AccordionDemo() {
  return (
    <Accordion className="w-full max-w-xl">
      {questions.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
