import type { Metadata } from 'next';
import { locales, localeMeta, type Locale } from '@/i18n/config';
import { site, siteUrl } from './config';

interface PageMeta {
  locale: Locale;
  /** Path without the language prefix, e.g. "/jobs". Use "" for the home page. */
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  /** Use the title as is instead of adding "| Paalam". */
  absoluteTitle?: boolean;
}

/** Canonical URL, hreflang alternates, Open Graph and Twitter tags for a page. */
export function pageMeta({ locale, path, title, description, noindex, absoluteTitle }: PageMeta): Metadata {
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...languages, 'x-default': `/en${path}` },
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `/${locale}${path}`,
      siteName: site.name,
      locale: localeMeta[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeMeta[l].og),
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: noindex ? { index: false, follow: false } : undefined,
  };
}

export const abs = (path: string) => `${siteUrl()}${path}`;

/** Serialise structured data safely for a <script type="application/ld+json"> tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
