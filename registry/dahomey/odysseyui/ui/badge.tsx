/**
 * components-ui-badge, from Odyssey UI (https://odysseyui.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! inline-flex items-center justify-center w-fit whitespace-nowrap shrink-0 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive overflow-hidden group/badge',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary:
          'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20',
        outline:
          'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost:
          'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
        red: 'bg-destructive/15 text-destructive',
        blue: 'bg-primary/15 text-primary',
        green:
          'bg-brand-3/15 text-brand-3',
        yellow:
          'bg-primary/15 text-primary',
        purple:
          'bg-brand-2/15 text-brand-2',
        pink: 'bg-brand-2/15 text-brand-2',
        orange:
          'bg-primary/15 text-primary',
        cyan: 'bg-brand-3/15 text-brand-3',
        indigo:
          'bg-brand-2/15 text-brand-2',
        violet:
          'bg-brand-2/15 text-brand-2',
        rose: 'bg-destructive/15 text-destructive',
        amber:
          'bg-primary/15 text-primary',
        lime: 'bg-brand-3/15 text-brand-3',
        emerald:
          'bg-brand-3/15 text-brand-3',
        sky: 'bg-primary/15 text-primary',
        slate:
          'bg-surface-2 text-foreground/80',
        fuchsia:
          'bg-brand-2/15 text-brand-2',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: 'badge',
      variant,
    },
  });
}

export { Badge, badgeVariants };
