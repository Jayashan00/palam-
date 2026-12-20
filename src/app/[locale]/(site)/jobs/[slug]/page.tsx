import type { Metadata } from 'next';
import { JobDetail } from '@/components/site/job-detail';
import { describeJob, districtName } from '@/data/describe';
import { seed } from '@/data/seed';
import { fmt, isLocale, locales, tx, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { abs, jsonLd, pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ locale: string; slug: string }> };
const asLocale = (value: string): Locale => (isLocale(value) ? value : 'en');

const liveJobs = seed.jobs.filter((j) => j.status === 'active');

export function generateStaticParams() {
  return locales.flatMap((locale) => liveJobs.map((job) => ({ locale, slug: job.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  const d = getDict(locale);
  const job = liveJobs.find((j) => j.slug === slug);
  if (!job) return pageMeta({ locale, path: `/jobs/${slug}`, title: d.meta.jobs.title, description: d.meta.jobs.desc, noindex: true });
  const company = seed.companies.find((c) => c.id === job.companyId);
  const values = {
    title: tx(job.title, locale),
    company: company?.name ?? '',
    district: districtName(job.districtId, locale),
    type: d.enums.jobType[job.type],
  };
  return pageMeta({
    locale,
    path: `/jobs/${slug}`,
    title: fmt(d.meta.job.title, values),
    description: fmt(d.meta.job.desc, values),
  });
}

const employmentType = { 'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', contract: 'CONTRACTOR', internship: 'INTERN' } as const;
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default async function JobPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  const d = getDict(locale);
  const job = liveJobs.find((j) => j.slug === slug);
  const company = job && seed.companies.find((c) => c.id === job.companyId);
  const category = job && seed.categories.find((c) => c.id === job.categoryId);

  let structured: unknown[] = [];
  if (job) {
    const text = describeJob(job, company, locale);
    const listHtml = (items: string[]) => `<ul>${items.map((i) => `<li>${escape(i)}</li>`).join('')}</ul>`;
    structured = [
      {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: tx(job.title, locale),
        description: `<p>${escape(text.summary)}</p><h3>${d.job.responsibilities}</h3>${listHtml(text.responsibilities)}<h3>${d.job.requirements}</h3>${listHtml(text.requirements)}<h3>${d.job.benefits}</h3>${listHtml(text.benefits)}`,
        identifier: { '@type': 'PropertyValue', name: company?.name, value: job.id },
        datePosted: job.postedAt,
        validThrough: job.deadline,
        employmentType: employmentType[job.type],
        directApply: true,
        totalJobOpening: job.openings,
        skills: job.skills.join(', '),
        inLanguage: locale,
        url: abs(`/${locale}/jobs/${job.slug}`),
        hiringOrganization: { '@type': 'Organization', name: company?.name, sameAs: company?.website },
        jobLocation: {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', addressLocality: districtName(job.districtId, 'en'), addressCountry: 'LK' },
        },
        ...(job.mode === 'remote'
          ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'Sri Lanka' } }
          : {}),
        ...(job.showSalary
          ? {
              baseSalary: {
                '@type': 'MonetaryAmount',
                currency: 'LKR',
                value: { '@type': 'QuantitativeValue', minValue: job.salaryMin, maxValue: job.salaryMax, unitText: 'MONTH' },
              },
            }
          : {}),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: d.nav.jobs, item: abs(`/${locale}/jobs`) },
          { '@type': 'ListItem', position: 2, name: tx(category?.name, locale), item: abs(`/${locale}/jobs?category=${job.categoryId}`) },
          { '@type': 'ListItem', position: 3, name: tx(job.title, locale) },
        ],
      },
    ];
  }

  return (
    <>
      {structured.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />}
      <JobDetail slug={slug} />
    </>
  );
}
