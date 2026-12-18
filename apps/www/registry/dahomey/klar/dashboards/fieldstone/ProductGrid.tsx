/**
 * Klar, dashboards/fieldstone/ProductGrid.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight, Star } from 'lucide-react'
import { Badge, Button } from '../../ui/primitives'
import { Card, CardHeader, Segmented } from '../../ui/layout'
import { Sparkline } from '../../charts/lines'
import { ChartDataTable } from '../../charts/a11y'
import { fmt } from '../../lib/format'
import { cn } from '../../lib/cn'
import { products, type Product } from './data'
import { ProductArt } from './ProductArt'

/** One row per product: price, units, revenue, stock and the 7-day trend (comma-separated). */
// oxlint-disable-next-line react/only-export-components -- CSV rows helper lives next to its chart
export function productGridToRows(data: Product[] = products) {
  return data.map((p, i) => ({
    rank: i + 1,
    product: p.name,
    glaze: p.glaze,
    price: p.price,
    units: p.units,
    revenue: p.units * p.price,
    stock: p.stock,
    capacity: p.capacity,
    daysCover: Math.round(p.stock / (p.units / 7)),
    trend: p.trend.join(', '),
  }))
}

/**
 * Ranked product cards with a 7-day sparkline and a segmented stock gauge.
 * Card text is real HTML; a hidden data table adds the sparkline values.
 * Comfortable for 3–12 products. The header wraps its controls below the title on narrow cards.
 */
export function ProductGrid({ ariaLabel = 'Top products, last 7 days' }: { ariaLabel?: string } = {}) {
  return (
    <Card className="relative p-6">
      <CardHeader
        className="flex-wrap"
        title="Top products"
        subtitle="Last 7 days · ranked by units sold"
        action={
          <>
            <Segmented size="xs" items={['Units', 'Revenue', 'Margin']} />
            <Button size="xs" variant="ghost" iconRight={ArrowRight}>All products</Button>
          </>
        }
      />
      <div className="mt-5 grid grid-cols-2 gap-4 @6xl/app:grid-cols-3">
        {products.map((p, i) => (
          <ProductCard key={p.name} p={p} rank={i + 1} />
        ))}
      </div>
      <ChartDataTable
        caption={ariaLabel}
        columns={[
          { key: 'rank', label: 'Rank' },
          { key: 'product', label: 'Product', align: 'left' },
          { key: 'price', label: 'Price', format: (v) => fmt.usd(v as number) },
          { key: 'units', label: 'Units sold' },
          { key: 'revenue', label: 'Revenue', format: (v) => fmt.usd(v as number) },
          { key: 'stock', label: 'Stock left' },
          { key: 'daysCover', label: 'Days of cover' },
          { key: 'trend', label: '7-day trend', align: 'left' },
        ]}
        rows={productGridToRows()}
      />
    </Card>
  )
}

function ProductCard({ p, rank }: { p: Product; rank: number }) {
  const low = p.stock / p.capacity < 0.15
  const revenue = p.units * p.price
  const daysLeft = Math.round(p.stock / (p.units / 7))
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-xl border border-border bg-surface-1 transition-shadow hover:ring-1 hover:ring-border">
      <div className="relative overflow-hidden">
        <ProductArt p={p} className="block aspect-[5/3] w-full transition-transform duration-500 group-hover:scale-[1.04]" />
        <span className="klar-num absolute top-2.5 left-2.5 grid h-6 min-w-6 place-items-center rounded-md bg-white/80 px-1.5 text-[11px] font-semibold text-[#222]">
          #{rank}
        </span>
        {low && (
          <Badge size="xs" tone="red" className="absolute top-2.5 right-2.5 bg-white/85" dot>
            Low stock
          </Badge>
        )}
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">{p.name}</h4>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] text-muted-foreground">
              {p.glaze}
              <span className="text-muted-foreground/60">·</span>
              <Star size={10} className="fill-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))] text-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]" /> {(4.6 + ((rank * 7) % 4) / 10).toFixed(1)}
            </p>
          </div>
          <span className="klar-num text-[13.5px] font-semibold">{fmt.usd(p.price)}</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="klar-num text-[17px] leading-none font-medium tracking-[-0.02em]">{fmt.usd(revenue)}</div>
            <div className="mt-1 text-[11.5px] text-muted-foreground">
              <span className="klar-num font-medium text-foreground/78">{p.units}</span> sold
            </div>
          </div>
          <Sparkline values={p.trend} width={84} height={30} area color="var(--primary)" />
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Stock</span>
            <span className={cn('klar-num', low ? 'font-semibold text-destructive' : 'text-foreground/78')}>
              {p.stock} left · {daysLeft}d cover
            </span>
          </div>
          <div className="mt-1.5 flex h-[5px] gap-[2px]">
            {Array.from({ length: 20 }, (_, i) => {
              const on = i < Math.max(1, Math.round((p.stock / p.capacity) * 20))
              return (
                <span
                  key={i}
                  className="flex-1 rounded-full"
                  style={{ background: on ? (low ? 'var(--destructive)' : 'var(--primary)') : 'var(--surface-3)' }}
                />
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}
