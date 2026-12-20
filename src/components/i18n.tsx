'use client';

import NextLink from 'next/link';
import { createContext, useContext, useMemo, type ComponentProps, type ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import type { Dict } from '@/i18n/dictionaries/en';

interface I18n {
  locale: Locale;
  d: Dict;
  /** Prefix an internal path with the active language: "/jobs" -> "/si/jobs". */
  href: (path: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  const value = useMemo<I18n>(
    () => ({ locale, d: dict, href: (path) => `/${locale}${path === '/' ? '' : path}` }),
    [locale, dict],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}

/** next/link that keeps the visitor in their language. */
export function Link({ href, ...props }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const { href: localize } = useI18n();
  const internal = href.startsWith('/');
  return <NextLink href={internal ? localize(href) : href} {...props} />;
}
