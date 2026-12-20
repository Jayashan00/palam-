import type { Metadata } from 'next';
import { PricingView } from '@/components/site/pricing-view';
import { pageContext, type LocaleParams } from '@/lib/page';
import { jsonLd, pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/pricing', title: d.meta.pricing.title, description: d.meta.pricing.desc });
}

export default async function PricingPage({ params }: LocaleParams) {
  const { d } = await pageContext(params);
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: d.pricing.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faq) }} />
      <PricingView />
    </>
  );
}
