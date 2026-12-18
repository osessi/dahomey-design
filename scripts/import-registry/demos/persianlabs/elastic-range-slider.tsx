import { useState } from "react";
import { ElasticRangeSlider } from "@/registry/dahomey/persianlabs/ui/elastic-range-slider";

// PersianLabs' docs demos (elastic-slider-price-range, elastic-slider-range-percent), in French.
export default function Preview() {
  const [range, setRange] = useState<[number, number]>([20000, 70000]);
  return (
    <div className="flex w-72 flex-col gap-4 py-6">
      <ElasticRangeSlider
        label="Prix"
        min={0}
        max={100000}
        step={1000}
        value={range}
        onValueChange={setRange}
        formatValue={(v) => `${Math.round(v / 1000)} k`}
        minThumbLabel="Prix minimum"
        maxThumbLabel="Prix maximum"
      />
      <ElasticRangeSlider label="Remise" min={0} max={100} step={5} defaultValue={[20, 60]} formatValue={(v) => `${v} %`} minThumbLabel="Remise minimum" maxThumbLabel="Remise maximum" />
    </div>
  );
}
