'use client';

import { Check, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from './i18n';
import { fmt } from '@/i18n/config';
import { buttonClass, type ButtonStyle } from './button-class';

/* ---------------------------------------------------------------- buttons */

export { buttonClass, type ButtonStyle };

export function Button({
  variant,
  size,
  full,
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  return <button type={type} className={buttonClass({ variant, size, full }, className)} {...props} />;
}

export function IconButton({
  label,
  className,
  children,
  tone = 'default',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'default' | 'danger' | 'success' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors disabled:opacity-40 disabled:pointer-events-none',
        tone === 'danger' && 'hover:bg-[color-mix(in_oklab,var(--danger)_12%,transparent)] hover:text-danger',
        tone === 'success' && 'hover:bg-[color-mix(in_oklab,var(--success)_12%,transparent)] hover:text-success',
        tone === 'default' && 'hover:bg-brand-soft hover:text-brand-strong',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- badges */

export type Tone = 'neutral' | 'brand' | 'accent' | 'success' | 'warn' | 'danger' | 'info';

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  const color = tone === 'neutral' ? 'var(--muted)' : tone === 'accent' ? 'var(--warn)' : `var(--${tone})`;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold leading-5 whitespace-nowrap',
        className,
      )}
      style={{
        color,
        background:
          tone === 'accent' ? 'var(--accent-soft)' : `color-mix(in oklab, ${color} ${tone === 'neutral' ? 12 : 14}%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}

export const statusTone: Record<string, Tone> = {
  active: 'success',
  pending: 'warn',
  paused: 'neutral',
  closed: 'neutral',
  rejected: 'danger',
  suspended: 'danger',
  applied: 'info',
  shortlisted: 'brand',
  interview: 'accent',
  offered: 'success',
  paid: 'success',
  refunded: 'warn',
  failed: 'danger',
};

/* ------------------------------------------------------------------ forms */

const control =
  'w-full rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_18%,transparent)] disabled:opacity-60 aria-[invalid=true]:border-danger';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, 'h-11', className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, 'min-h-28 py-2.5 leading-relaxed', className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select className={cn(control, 'h-11 appearance-none pr-10', className)} {...props}>
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string | false;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-sm text-danger">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-sm text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-4 rounded-lg text-left disabled:opacity-60"
    >
      <span>
        <span className="block text-[15px] font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-brand' : 'bg-line-strong',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[15px] text-ink">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand',
          checked ? 'border-brand bg-brand text-[var(--on-brand)]' : 'border-line-strong bg-surface',
        )}
      >
        {checked && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}

/** Free-text tags: type, press Enter. */
export function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const tag = draft.trim().replace(/,$/, '');
    if (tag && !value.some((v) => v.toLowerCase() === tag.toLowerCase())) onChange([...value, tag]);
    setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <div className={cn(control, 'flex min-h-11 flex-wrap items-center gap-1.5 py-1.5 focus-within:border-brand')}>
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-brand-soft py-0.5 pr-1 pl-2 text-sm font-medium text-brand-strong">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((v) => v !== tag))} className="grid size-5 place-items-center rounded hover:bg-surface">
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        onBlur={add}
        placeholder={value.length ? '' : placeholder}
        className="min-w-32 flex-1 bg-transparent py-1 text-[15px] outline-none"
      />
    </div>
  );
}

/* ----------------------------------------------------------------- layout */

export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn('rounded-2xl border border-line bg-surface', className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          {title && <h2 className="text-[17px]">{title}</h2>}
          {action}
        </header>
      )}
      <div className={bodyClassName ?? 'p-5'}>{children}</div>
    </section>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {/* a small empty arch: the bridge with nobody on it yet */}
      <svg width="72" height="56" viewBox="0 0 72 56" aria-hidden className="mb-4 text-line-strong">
        <path d="M4 54V30a16 16 0 0 1 32 0v24M36 54V30a16 16 0 0 1 32 0v24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 10h72" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h3 className="text-lg">{title}</h3>
      {body && <p className="mt-1.5 max-w-sm text-[15px] text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-xl border border-line bg-surface-2 p-1', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors',
            value === option.value ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-line' : 'text-muted hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  const { d } = useI18n();
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <IconButton label={d.common.previous} disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="size-4" />
      </IconButton>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
          <button
            type="button"
            aria-label={fmt(d.common.page, { n: p })}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
            className={cn(
              'tnum grid size-9 place-items-center rounded-lg text-sm font-semibold',
              p === page ? 'bg-deep text-on-deep' : 'text-muted hover:bg-brand-soft hover:text-brand-strong',
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <IconButton label={d.common.next} disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        <ChevronRight className="size-4" />
      </IconButton>
    </nav>
  );
}
