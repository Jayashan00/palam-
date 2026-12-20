import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/legal';
import { fmt } from '@/i18n/config';
import { dateText } from '@/lib/format';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/privacy', title: d.meta.privacy.title, description: d.meta.privacy.desc });
}

export default async function PrivacyPage({ params }: LocaleParams) {
  const { locale, d } = await pageContext(params);
  return (
    <LegalPage
      title={d.meta.privacy.title}
      updated={fmt(d.legal.updated, { date: dateText('2026-12-01', locale) })}
      sections={d.legal.privacy}
    />
  );
}
