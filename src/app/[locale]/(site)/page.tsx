import type { Metadata } from 'next';
import { HomeView } from '@/components/site/home-view';
import { isLocale, locales, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { site } from '@/lib/config';
import { abs, jsonLd, pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };
const asLocale = (value: string): Locale => (isLocale(value) ? value : 'en');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  const d = getDict(locale);
  return pageMeta({
    locale,
    path: '',
    title: `${site.name} | ${d.meta.home.title}`,
    description: d.meta.home.desc,
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: Props) {
  const locale = asLocale((await params).locale);
  const d = getDict(locale);
  const structured = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: site.name,
      alternateName: [site.nameSi, site.nameTa],
      url: abs(`/${locale}`),
      logo: abs('/icon.svg'),
      email: site.email,
      telephone: site.phone,
      address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: site.address.city, addressCountry: site.address.country },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      description: d.meta.home.desc,
      url: abs(`/${locale}`),
      inLanguage: locales,
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: abs(`/${locale}/jobs?q={search_term_string}`) },
        'query-input': 'required name=search_term_string',
      },
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <HomeView />
    </>
  );
}
