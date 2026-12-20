import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/legal';
import { fmt } from '@/i18n/config';
import { dateText } from '@/lib/format';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/terms', title: d.meta.terms.title, description: d.meta.terms.desc });
}

export default async function TermsPage({ params }: LocaleParams) {
  const { locale, d } = await pageContext(params);
  return (
    <LegalPage
      title={d.meta.terms.title}
      updated={fmt(d.legal.updated, { date: dateText('2026-12-01', locale) })}
      sections={d.legal.terms}
    />
  );
}
