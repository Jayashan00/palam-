'use client';

import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';
import { cn } from '@/lib/cn';
import { Button, IconButton } from './ui';
import { useI18n } from './i18n';

/* ------------------------------------------------------------------ modal */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  side = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Slide in from the right as a drawer instead of a centred dialog. */
  side?: boolean;
}) {
  const { d } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  // keep the latest onClose without re-running the open effect, so typing
  // inside the dialog never moves focus away from the field
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex', side ? 'justify-end' : 'items-end justify-center p-0 sm:items-center sm:p-6')}>
      <div className="animate-fade absolute inset-0 bg-[rgb(14_9_52/0.6)] backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-dvh w-full flex-col bg-surface shadow-pop outline-none',
          side
            ? 'animate-slide-in h-dvh max-w-xl border-l border-line'
            : cn(
                'animate-rise max-h-[92dvh] rounded-t-3xl border border-line sm:rounded-3xl',
                size === 'sm' && 'sm:max-w-md',
                size === 'md' && 'sm:max-w-xl',
                size === 'lg' && 'sm:max-w-3xl',
              ),
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="text-lg">{title}</h2>
          <IconButton label={d.common.close} onClick={onClose}>
            <X className="size-5" />
          </IconButton>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-2 px-5 py-4 sm:rounded-b-3xl sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body?: string;
  confirmLabel?: string;
}) {
  const { d } = useI18n();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {d.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel ?? d.common.delete}
          </Button>
        </>
      }
    >
      <p className="text-[15px] text-muted">{body ?? d.common.confirmDeleteBody}</p>
    </Modal>
  );
}

/* ------------------------------------------------------------------- menu */

export function Menu({
  label,
  button,
  children,
  align = 'end',
  className,
  panelClassName,
}: {
  label: string;
  button: ReactNode;
  children: ReactNode;
  align?: 'start' | 'end';
  className?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)} className={className}>
        {button}
      </button>
      {open && (
        <div
          role="menu"
          onClick={() => setOpen(false)}
          className={cn(
            'animate-rise absolute z-40 mt-2 min-w-56 rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-pop',
            align === 'end' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export const menuItemClass =
  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[15px] font-medium text-ink hover:bg-brand-soft hover:text-brand-strong';

/* ------------------------------------------------------------------ toast */

type ToastTone = 'ok' | 'error' | 'info';
interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

const useToasts = create<{ items: ToastItem[]; push: (item: ToastItem) => void; drop: (id: number) => void }>((set) => ({
  items: [],
  push: (item) => set((s) => ({ items: [...s.items.slice(-2), item] })),
  drop: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));

let toastId = 0;
export function toast(text: string, tone: ToastTone = 'ok') {
  const id = ++toastId;
  useToasts.getState().push({ id, text, tone });
  setTimeout(() => useToasts.getState().drop(id), 3800);
}

export function Toaster() {
  const items = useToasts((s) => s.items);
  const drop = useToasts((s) => s.drop);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-20 sm:pb-6">
      {items.map((item) => {
        const Icon = item.tone === 'ok' ? CircleCheck : item.tone === 'error' ? CircleAlert : Info;
        return (
          <div
            key={item.id}
            role="status"
            className="animate-rise pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl bg-deep px-4 py-3 text-[15px] font-medium text-on-deep shadow-pop"
          >
            <Icon className={cn('mt-0.5 size-5 shrink-0', item.tone === 'error' ? 'text-[#ff9aa9]' : 'text-accent')} />
            <span className="min-w-0 flex-1">{item.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => drop(item.id)} className="rounded p-0.5 text-on-deep-muted hover:text-on-deep">
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
