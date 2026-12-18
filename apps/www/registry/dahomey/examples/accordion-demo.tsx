import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/dahomey/ui/accordion";

const ITEMS = [
  {
    value: "install",
    question: "Comment installer un composant ?",
    answer: "Lance la CLI shadcn avec l'adresse du composant. Le fichier arrive dans ton projet, à toi de le modifier.",
  },
  {
    value: "theme",
    question: "Va-t-il suivre mon thème actuel ?",
    answer: "Les composants lisent les variables de shadcn, plus deux couleurs de marque et trois surfaces, avec des valeurs de repli.",
  },
  {
    value: "motion",
    question: "Et les mouvements réduits ?",
    answer: "Chaque animation s'arrête quand le système demande moins de mouvement. Le contenu reste le même, immobile.",
  },
];

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["install"]} className="w-full max-w-md">
      {ITEMS.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
