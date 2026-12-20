import { isLocale, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Resolve the language and dictionary for a server page. */
export async function pageContext(params: Promise<{ locale: string }>) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  return { locale, d: getDict(locale) };
}
