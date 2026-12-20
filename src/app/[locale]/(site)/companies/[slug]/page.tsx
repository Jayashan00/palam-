import type { Metadata } from 'next';
import { CompanyView } from '@/components/site/companies-view';
import { describeCompany, districtName } from '@/data/describe';
import { seed } from '@/data/seed';
import { fmt, isLocale, locales, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { abs, jsonLd, pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ locale: string; slug: string }> };
const asLocale = (value: string): Locale => (isLocale(value) ? value : 'en');

export function generateStaticParams() {
  return locales.flatMap((locale) => seed.companies.map((company) => ({ locale, slug: company.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  const d = getDict(locale);
  const company = seed.companies.find((c) => c.slug === slug);
  if (!company) return pageMeta({ locale, path: `/companies/${slug}`, title: d.meta.companies.title, description: d.meta.companies.desc, noindex: true });
  const values = { name: company.name, district: districtName(company.districtId, locale) };
  return pageMeta({
    locale,
    path: `/companies/${slug}`,
    title: fmt(d.meta.company.title, values),
    description: fmt(d.meta.company.desc, values),
  });
}

export default async function CompanyPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  const company = seed.companies.find((c) => c.slug === slug);
  const category = seed.categories.find((c) => c.id === company?.categoryId);
  return (
    <>
      {company && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: company.name,
              description: describeCompany(company, category, locale),
              url: abs(`/${locale}/companies/${company.slug}`),
              sameAs: company.website,
              foundingDate: String(company.founded),
              address: { '@type': 'PostalAddress', addressLocality: districtName(company.districtId, 'en'), addressCountry: 'LK' },
            }),
          }}
        />
      )}
      <CompanyView slug={slug} />
    </>
  );
}
