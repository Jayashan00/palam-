'use client';

import { useEffect, type ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import type { Dict } from '@/i18n/dictionaries/en';
import { site } from '@/lib/config';
import { useStore } from '@/lib/store';
import { I18nProvider } from './i18n';
import { Toaster } from './overlay';
import { DemoDock } from './site/chrome';

/** Loads the visitor's saved demo data from localStorage after the first paint. */
function StoreHydrator({ locale }: { locale: Locale }) {
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).finally(() => useStore.getState().setHydrated());
  }, []);
  useEffect(() => {
    document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000;samesite=lax`;
  }, [locale]);
  return null;
}

export function Providers({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  return (
    <I18nProvider locale={locale} dict={dict}>
      <StoreHydrator locale={locale} />
      {children}
      <Toaster />
      {site.demo && <DemoDock />}
    </I18nProvider>
  );
}
