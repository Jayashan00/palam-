import type { MetadataRoute } from 'next';
import { seed } from '@/data/seed';
import { locales } from '@/i18n/config';
import { siteUrl } from '@/lib/config';

type Frequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

/** Every public page in all three languages, each pointing at its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const entry = (path: string, changeFrequency: Frequency, priority: number, lastModified: string | Date = new Date()) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])) },
    }));

  return [
    ...entry('', 'daily', 1),
    ...entry('/jobs', 'hourly', 0.9),
    ...entry('/companies', 'daily', 0.8),
    ...entry('/pricing', 'monthly', 0.7),
    ...entry('/about', 'monthly', 0.5),
    ...entry('/contact', 'yearly', 0.4),
    ...entry('/faq', 'monthly', 0.5),
    ...entry('/terms', 'yearly', 0.2),
    ...entry('/privacy', 'yearly', 0.2),
    ...seed.jobs.filter((j) => j.status === 'active').flatMap((job) => entry(`/jobs/${job.slug}`, 'daily', 0.8, job.postedAt)),
    ...seed.companies.filter((c) => c.status === 'active').flatMap((company) => entry(`/companies/${company.slug}`, 'weekly', 0.6)),
  ];
}
