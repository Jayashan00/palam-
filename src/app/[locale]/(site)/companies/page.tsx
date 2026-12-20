import type { Metadata } from 'next';
import { CompaniesView } from '@/components/site/companies-view';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/companies', title: d.meta.companies.title, description: d.meta.companies.desc });
}

export default function CompaniesPage() {
  return <CompaniesView />;
}
