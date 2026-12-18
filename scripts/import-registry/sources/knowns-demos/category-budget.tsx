"use client";

import { CategoryBudget } from "@/components/ui/knowns/blocks/expense/category-budget";
import { CATEGORIES } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[560px]">
      <CategoryBudget
        periodLabel="Décembre"
        day={18}
        days={31}
        categories={CATEGORIES}
        currency="EUR"
        locale="fr-FR"
        lines={[
          { category: "travel", spent: 2140, limit: 3000, alertAt: 0.8 },
          { category: "meals", spent: 820, limit: 1000 },
          { category: "office", spent: 520, limit: 500 },
          { category: "software", spent: 246, limit: 400 },
        ]}
        history={{ software: [258, 231, 246] }}
        onLimitChange={() => {}}
      />
    </div>
  );
}
