import type { Metadata } from 'next';
import { Link } from '@/components/i18n';
import { PageHeader } from '@/components/site/page-header';
import { Faq } from '@/components/site/pricing-view';
import { buttonClass } from '@/components/button-class';
import { pageContext, type LocaleParams } from '@/lib/page';
import { jsonLd, pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/faq', title: d.meta.faq.title, description: d.meta.faq.desc });
}

export default async function FaqPage({ params }: LocaleParams) {
  const { d } = await pageContext(params);
  const all = [...d.faq.seekerItems, ...d.pricing.faq];
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: all.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <PageHeader title={d.faq.title} sub={d.faq.sub} />
      <div className="container-page max-w-4xl space-y-12 py-10 md:py-14">
        <section>
          <h2 className="display mb-5 text-2xl md:text-3xl">{d.faq.seekers}</h2>
          <Faq items={d.faq.seekerItems} />
        </section>
        <section>
          <h2 className="display mb-5 text-2xl md:text-3xl">{d.faq.employers}</h2>
          <Faq items={d.pricing.faq} />
        </section>
        <section className="flex flex-col items-start gap-4 rounded-3xl bg-deep p-8 text-on-deep md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl">{d.faq.more}</h2>
          <Link href="/contact" className={buttonClass()}>
            {d.faq.contact}
          </Link>
        </section>
      </div>
    </>
  );
}
