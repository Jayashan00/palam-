import type { Metadata } from 'next';
import { Link } from '@/components/i18n';
import { Photo } from '@/components/photo';
import { PageHeader } from '@/components/site/page-header';
import { buttonClass } from '@/components/button-class';
import { districts, seed } from '@/data/seed';
import { locales } from '@/i18n/config';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/about', title: d.meta.about.title, description: d.meta.about.desc });
}

export default async function AboutPage({ params }: LocaleParams) {
  const { d } = await pageContext(params);
  const reach = [
    { n: seed.jobs.filter((j) => j.status === 'active').length, label: d.about.reach.jobs },
    { n: seed.companies.length, label: d.about.reach.companies },
    { n: districts.length, label: d.about.reach.districts },
    { n: locales.length, label: d.about.reach.languages },
  ];
  return (
    <>
      <PageHeader title={d.about.title} sub={d.about.lead} className="md:py-20" />

      <section className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <h2 className="display text-3xl md:text-4xl">{d.about.storyTitle}</h2>
          <div className="mt-5 max-w-[62ch] space-y-4 text-lg leading-relaxed text-muted">
            {d.about.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div aria-hidden className="flex items-end justify-center gap-3">
          <Photo id={36847005} alt="" ratio={1.6} sizes="200px" className="arch h-64 w-40 md:h-80 md:w-48" />
          <Photo id={3184356} alt="" ratio={1.6} sizes="200px" className="arch h-80 w-40 md:h-[26rem] md:w-48" />
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page py-14 md:py-20">
          <h2 className="display text-3xl md:text-4xl">{d.about.valuesTitle}</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {d.about.values.map((value) => (
              <div key={value.title} className="border-t-[3px] border-brand pt-4">
                <dt className="text-xl font-semibold">{value.title}</dt>
                <dd className="mt-2 max-w-[52ch] text-[17px] text-muted">{value.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <h2 className="display text-3xl md:text-4xl">{d.about.reachTitle}</h2>
        <dl className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
          {reach.map((item) => (
            <div key={item.label}>
              <dd className="wordmark tnum text-5xl text-brand md:text-6xl">{item.n}</dd>
              <dt className="mt-2 text-[17px] text-muted">{item.label}</dt>
            </div>
          ))}
        </dl>
        <Link href="/jobs" className={buttonClass({ size: 'lg' }, 'mt-10')}>
          {d.about.cta}
        </Link>
      </section>
    </>
  );
}
