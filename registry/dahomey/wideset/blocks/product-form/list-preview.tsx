'use client';

/**
 * Product form, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Card } from '../../ui/card/Card';
import { useId } from 'react';

import { CoverPlaceholder } from './cover-placeholder';
import { type ProductDraft, variantFields, variantsOf } from './data';
import { formatUsd, parseAmount } from './format';

/** The price a list shows: one figure, or the lowest with "From" when the variants differ. */
function priceOf(draft: ProductDraft) {
  const variants = draft.hasOptions ? variantsOf(draft.options) : [];
  const prices = (
    variants.length > 0
      ? variants.map((variant) => variantFields(draft, variant).price)
      : [draft.price]
  )
    .map(parseAmount)
    .filter((cents) => cents > 0);
  if (prices.length === 0) return null;
  const low = Math.min(...prices);
  return {
    label: low === Math.max(...prices) ? formatUsd(low) : `From ${formatUsd(low)}`,
    low,
  };
}

/**
 * The product as the catalogue will list it: the cover, the name, the line under it and the
 * price, redrawn on every keystroke. Blocks ship no images, so the cover is the same neutral
 * tile as in Media; with no photo it says so. The catalogue card is its own container, so its
 * title sits above it rather than in a second box around it.
 */
export function ListPreview({ draft }: { draft: ProductDraft }) {
  const price = priceOf(draft);
  const compareAt = parseAmount(draft.compareAt);
  const name = draft.name.trim();
  const cover = draft.photos[0];
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="gap-ws-9 flex flex-col">
      <div className="gap-ws-2 flex flex-col">
        <h2 id={titleId} className="typography-label-strong-md text-ws-static-strong">
          Preview
        </h2>
        <p className="typography-body-md text-ws-static-subtle">How it shows in the catalogue.</p>
      </div>
      <Card>
        <Card.Media ratio="16/9">
          <CoverPlaceholder cover={cover} />
        </Card.Media>
        <Card.Content contentClassName="pr-ws-6">
          <div className="gap-ws-5 flex flex-col">
            <div className="gap-ws-2 flex flex-col">
              <p
                className={
                  name
                    ? 'typography-label-strong-md text-ws-static-strong'
                    : 'typography-label-strong-md text-ws-static-subtle'
                }
              >
                {name || 'Product name'}
              </p>
              {draft.summary.trim() && (
                <p className="typography-body-sm text-ws-static-subtle line-clamp-2">
                  {draft.summary}
                </p>
              )}
            </div>
            <p className="gap-ws-3 flex items-baseline tabular-nums">
              {price ? (
                <span className="typography-label-strong-md text-ws-static-strong">
                  {price.label}
                </span>
              ) : (
                <span className="typography-label-md text-ws-static-subtle">No price yet</span>
              )}
              {price && compareAt > price.low && (
                <s className="typography-label-sm text-ws-static-subtle">{formatUsd(compareAt)}</s>
              )}
            </p>
          </div>
        </Card.Content>
      </Card>
    </section>
  );
}
