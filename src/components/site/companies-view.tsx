'use client';

import { BadgeCheck, CalendarDays, ExternalLink, MapPin, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { describeCompany, districtName } from '@/data/describe';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { usePublicJobs, useStore } from '@/lib/store';
import { CategoryIcon, CompanyMark } from '../brand';
import { Link, useI18n } from '../i18n';
import { Photo } from '../photo';
import { buttonClass, EmptyState } from '../ui';
import { JobRow } from './job-row';

function useOpenJobCounts() {
  const jobs = usePublicJobs();
  return useMemo(() => {
    const m = new Map<string, number>();
    jobs.forEach((j) => m.set(j.companyId, (m.get(j.companyId) ?? 0) + 1));
    return m;
  }, [jobs]);
}

export function CompaniesView() {
  const { d, locale } = useI18n();
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const counts = useOpenJobCounts();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');

  const visible = useMemo(
    () =>
      companies
        .filter((c) => c.status === 'active')
        .filter((c) => !category || c.categoryId === category)
        .filter((c) => !q.trim() || `${c.name} ${c.tagline.en} ${c.tagline.si} ${c.tagline.ta}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)),
    [companies, category, q, counts],
  );
  const usedCategories = categories.filter((c) => companies.some((x) => x.categoryId === c.id && x.status === 'active'));

  return (
    <>
      <section className="hero-bg text-on-deep">
        <div className="container-page py-10 md:py-14">
          <h1 className="display text-4xl md:text-5xl">{d.companies.title}</h1>
          <p className="mt-3.5 max-w-2xl text-lg text-on-deep-muted">{d.companies.sub}</p>
          <label className="mt-6 flex max-w-xl items-center gap-3 rounded-full bg-surface py-1.5 pr-2 pl-5 text-ink shadow-pop">
            <Search className="size-5 shrink-0 text-muted" aria-hidden />
            <span className="sr-only">{d.companies.searchPh}</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={d.companies.searchPh}
              className="h-11 w-full min-w-0 bg-transparent text-base outline-none"
            />
          </label>
        </div>
      </section>

      <div className="container-page py-8 md:py-12">
        <div className="scroll-clean -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {[{ id: '', label: d.common.all }, ...usedCategories.map((c) => ({ id: c.id, label: tx(c.name, locale) }))].map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={category === chip.id}
              onClick={() => setCategory(chip.id)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                category === chip.id ? 'border-deep bg-deep text-on-deep' : 'border-line-strong bg-surface text-ink hover:border-brand',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState title={d.common.noResults} body={d.common.noResultsHint} />
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((company) => {
              const n = counts.get(company.id) ?? 0;
              const cat = categories.find((c) => c.id === company.categoryId);
              return (
                <li key={company.id}>
                  <Link
                    href={`/companies/${company.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-brand"
                  >
                    <Photo
                      id={company.cover}
                      alt=""
                      ratio={0.4}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="h-32"
                      imgClassName="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="flex flex-1 flex-col px-5 pb-5">
                      <CompanyMark company={company} size={56} className="relative -mt-7 ring-4 ring-surface" />
                      <h2 className="mt-3 flex items-center gap-1.5 text-lg">
                        {company.name}
                        {company.verified && <BadgeCheck className="size-[18px] shrink-0 text-brand" aria-label={d.common.verified} />}
                      </h2>
                      <p className="mt-1 flex-1 text-[15px] text-muted">{tx(company.tagline, locale)}</p>
                      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CategoryIcon icon={cat?.icon ?? 'other'} className="size-4" />
                          {tx(cat?.short, locale)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-4" aria-hidden />
                          {districtName(company.districtId, locale)}
                        </span>
                      </p>
                      <p className="tnum mt-4 border-t border-line pt-3 text-[15px] font-semibold text-brand">
                        {n === 0 ? <span className="font-medium text-muted">{d.companies.noOpenJobs}</span> : n === 1 ? d.companies.openJobsOne : fmt(d.companies.openJobs, { n })}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}

export function CompanyView({ slug }: { slug: string }) {
  const { d, locale } = useI18n();
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const jobs = usePublicJobs();
  const company = companies.find((c) => c.slug === slug);

  if (!company || company.status === 'suspended') {
    return (
      <div className="container-page py-20">
        <EmptyState
          title={d.companies.notFound}
          action={
            <Link href="/companies" className={buttonClass({ variant: 'brand' })}>
              {d.home.allCompanies}
            </Link>
          }
        />
      </div>
    );
  }

  const category = categories.find((c) => c.id === company.categoryId);
  const open = jobs.filter((j) => j.companyId === company.id);
  const facts = [
    { icon: <CategoryIcon icon={category?.icon ?? 'other'} className="size-4" />, label: d.companies.industry, value: tx(category?.name, locale) },
    { icon: <MapPin className="size-4" aria-hidden />, label: d.companies.headOffice, value: districtName(company.districtId, locale) },
    { icon: <Users className="size-4" aria-hidden />, label: d.companies.size, value: company.size },
    { icon: <CalendarDays className="size-4" aria-hidden />, label: d.companies.founded, value: String(company.founded) },
  ];

  return (
    <>
      <section className="hero-bg text-on-deep">
        <div className="container-page flex flex-col gap-5 py-10 md:flex-row md:items-center md:py-14">
          <CompanyMark company={company} size={84} />
          <div className="min-w-0">
            <h1 className="display flex flex-wrap items-center gap-3 text-3xl md:text-[2.75rem]">
              {company.name}
              {company.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-sm font-semibold tracking-normal text-accent">
                  <BadgeCheck className="size-4" aria-hidden /> {d.common.verified}
                </span>
              )}
            </h1>
            <p className="mt-3 text-lg text-on-deep-muted">{tx(company.tagline, locale)}</p>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-8">
          <Photo id={company.cover} alt="" ratio={0.42} sizes="(min-width: 1024px) 820px, 100vw" className="h-52 rounded-3xl md:h-80" eager />
          <section className="rounded-3xl border border-line bg-surface p-6 md:p-8">
            <h2 className="text-xl">{d.companies.about}</h2>
            <p className="mt-4 max-w-[68ch] text-[17px] leading-relaxed whitespace-pre-line">{describeCompany(company, category, locale)}</p>
          </section>
          <section>
            <h2 className="display text-2xl md:text-3xl">{fmt(d.companies.jobsAt, { name: company.name })}</h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface">
              {open.length ? (
                <div className="divide-y divide-line">
                  {open.map((job) => (
                    <JobRow key={job.id} job={job} company={company} />
                  ))}
                </div>
              ) : (
                <EmptyState title={d.companies.noOpenJobs} />
              )}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="text-[17px]">{d.companies.facts}</h2>
            <dl className="mt-4 space-y-3.5">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-center justify-between gap-4 text-[15px]">
                  <dt className="flex items-center gap-2 text-muted">
                    {fact.icon} {fact.label}
                  </dt>
                  <dd className="text-right font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer nofollow" className={buttonClass({ variant: 'outline', size: 'sm', full: true }, 'mt-5')}>
                {d.companies.website} <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
