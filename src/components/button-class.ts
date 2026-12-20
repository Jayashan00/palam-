/**
 * Button styling as a plain function so server components can style links
 * as buttons without pulling in client code.
 */
import { cn } from '@/lib/cn';

const buttonVariants = {
  accent: 'bg-accent text-accent-ink hover:bg-accent-strong',
  brand: 'bg-brand text-[var(--on-brand)] hover:bg-brand-strong',
  outline: 'border border-line-strong bg-surface text-ink hover:border-brand hover:text-brand',
  ghost: 'text-ink hover:bg-brand-soft',
  soft: 'bg-brand-soft text-brand-strong hover:brightness-95',
  danger:
    'border border-[color-mix(in_oklab,var(--danger)_45%,transparent)] text-danger hover:bg-[color-mix(in_oklab,var(--danger)_10%,transparent)]',
  onDeep: 'border border-white/25 text-on-deep hover:bg-white/10',
} as const;

const buttonSizes = {
  sm: 'min-h-9 px-3 text-sm rounded-lg gap-1.5',
  md: 'min-h-11 px-4 text-[15px] rounded-[10px] gap-2',
  lg: 'min-h-13 px-6 text-base rounded-xl gap-2',
} as const;

export interface ButtonStyle {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  full?: boolean;
}

export function buttonClass({ variant = 'accent', size = 'md', full = false }: ButtonStyle = {}, extra?: string) {
  return cn(
    'inline-flex items-center justify-center font-semibold leading-tight transition-colors select-none disabled:opacity-50 disabled:pointer-events-none',
    buttonVariants[variant],
    buttonSizes[size],
    full && 'w-full',
    extra,
  );
}
