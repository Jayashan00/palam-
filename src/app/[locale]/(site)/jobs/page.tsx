import type { Metadata } from 'next';
import { JobsExplorer } from '@/components/site/jobs-explorer';
import { isLocale, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { parseFilters } from '@/lib/search';
import { pageMeta } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const asLocale = (value: string): Locale => (isLocale(value) ? value : 'en');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  const d = getDict(locale);
  return pageMeta({ locale, path: '/jobs', title: d.meta.jobs.title, description: d.meta.jobs.desc });
}

export default async function JobsPage({ searchParams }: Props) {
  const initial = parseFilters(await searchParams);
  // the key remounts the explorer when a link changes the query from outside
  return <JobsExplorer key={JSON.stringify(initial)} initial={initial} />;
}
