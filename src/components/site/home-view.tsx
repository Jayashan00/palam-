'use client';

import { BadgeCheck, BellRing, Check, CircleCheck, Clock, Flame, Languages, MapPin, Search, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { districtName } from '@/data/describe';
import { districts } from '@/data/seed';
import type { AppStatus, Company, Job, JobType } from '@/data/types';
import { fmt, locales, localeMeta, tx, type Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { money, salaryRange } from '@/lib/format';
import { usePublicJobs, useStore } from '@/lib/store';
import { CompanyMark, TimeAgo } from '../brand';
import { Link, useI18n } from '../i18n';
import { Photo } from '../photo';
import { Badge, buttonClass, Segmented, statusTone } from '../ui';
import { LocaleSwitcher } from './chrome';
import { SaveButton } from './job-row';
import { ArchPerson, Bubble, lookFor, people, Person, Sparkle, Squiggle, tintFor, tints } from './people';
import { Faq } from './pricing-view';

const PLACES = [
  { id: 'colombo', photo: 33511789 },
  { id: 'kandy', photo: 20836970 },
  { id: 'galle', photo: 27669312 },
  { id: 'jaffna', photo: 7927514 },
  { id: 'nuwara-eliya', photo: 321570 },
];

const HELLO: Record<Locale, string> = { en: 'Hello!', si: 'ආයුබෝවන්!', ta: 'வணக்கம்!' };
const STAGES: AppStatus[] = ['applied', 'shortlisted', 'interview', 'offered'];
const JOB_TYPES: JobType[] = ['full-time', 'part-time', 'contract', 'internship'];

const h2 = 'display section-title';
const floatCard = 'absolute rounded-2xl bg-white text-[#16133d] shadow-pop';

/* ------------------------------------------------------------------ hero art */
function HeroScene({ job, company }: { job: Job | undefined; company: Company | undefined }) {
  const { d, locale } = useI18n();
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/9] w-full max-w-[21rem] sm:max-w-md lg:max-w-[35rem]">
      <span className="absolute top-[7%] left-[12%] size-[76%] rounded-full border-2 border-dashed border-white/20" />
      <span className="dots absolute top-0 right-[3%] size-[19%] text-white/30" />
      <Sparkle className="absolute top-[9%] left-[6%] w-[6%] text-accent" />
      <Sparkle className="absolute right-[44%] bottom-[3%] w-[4%] text-white/70" />

      <ArchPerson look={people.healthcare} from="#ffd98a" to="#ff9a2e" className="absolute bottom-0 left-[1%] w-[47%]" />
      <ArchPerson look={people.engineering} from="#d9d0ff" to="#a08cff" className="absolute right-[1%] bottom-[15%] w-[47%]" />

      <Bubble look={people.hospitality} tint={tints[3]} className="animate-float-slow absolute top-0 left-[37%] w-[17%]" />
      <Bubble look={people.design} tint={tints[2]} className="animate-float absolute right-0 bottom-[1%] w-[14%] [animation-delay:-3s]" />

      {job && (
        <div className={cn(floatCard, 'animate-float top-[19%] -left-[2%] w-[56%] p-[3.2%] sm:w-[50%]')}>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5b3df5] sm:text-[13px]">
            <BellRing className="size-3.5 shrink-0" />
            <span className="truncate">{d.home.matchLabel}</span>
          </p>
          <div className="mt-1.5 flex items-center gap-2.5">
            <CompanyMark company={company} size={36} className="max-sm:hidden" />
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-snug font-semibold sm:text-[15px]">{tx(job.title, locale)}</p>
              <p className="tnum truncate text-[11px] text-[#5f5b80] sm:text-[13px]">
                {job.showSalary ? salaryRange(job.salaryMin, job.salaryMax, locale) : districtName(job.districtId, locale)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={cn(floatCard, 'animate-float right-[10%] bottom-[7%] flex items-center gap-2.5 p-[2.6%] pr-[4%] [animation-delay:-2s]')}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1f8a4c] text-white sm:size-10">
          <Check className="size-4 sm:size-5" strokeWidth={3} />
        </span>
        <span className="min-w-0">
          <span className="block text-[11px] text-[#5f5b80] sm:text-[13px]">{d.home.updateLabel}</span>
          <span className="block text-[13px] leading-snug font-semibold sm:text-[15px]">{d.enums.appStatus.shortlisted}</span>
        </span>
      </div>

      <div className="absolute top-[6%] right-[12%] flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[12px] font-semibold text-accent-ink shadow-pop sm:text-sm">
        <Languages className="size-4" />
        <span>EN</span>
        <span lang="si">සිං</span>
        <span lang="ta">தமிழ்</span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- one vacancy */
function JobCard({ job, company }: { job: Job; company: Company | undefined }) {
  const { d, locale } = useI18n();
  return (
    <article className="group relative flex h-full flex-col rounded-3xl border border-line bg-bg p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-lift">
      <div className="flex items-start gap-3">
        <CompanyMark company={company} size={48} />
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="flex items-center gap-1 text-[15px] font-medium">
            <span className="truncate">{company?.name}</span>
            {company?.verified && <BadgeCheck className="size-4 shrink-0 text-brand" aria-label={d.common.verified} />}
          </p>
          <p className="flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{districtName(job.districtId, locale)}</span>
          </p>
        </div>
        <SaveButton jobId={job.id} className="relative z-10 bg-surface" />
      </div>
      <h3 className="mt-4 text-lg leading-snug font-semibold">
        <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
          {tx(job.title, locale)}
        </Link>
      </h3>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge>{d.enums.jobType[job.type]}</Badge>
        <Badge>{d.enums.mode[job.mode]}</Badge>
        {job.featured && (
          <Badge tone="accent">
            <Star className="size-3" aria-hidden /> {d.common.featured}
          </Badge>
        )}
        {job.urgent && (
          <Badge tone="danger">
            <Flame className="size-3" aria-hidden /> {d.common.urgent}
          </Badge>
        )}
      </div>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-4">
          <p className="tnum text-[15px] font-semibold">
            {job.showSalary ? salaryRange(job.salaryMin, job.salaryMax, locale) : <span className="font-medium text-muted">{d.jobs.negotiable}</span>}
          </p>
          <p className="inline-flex items-center gap-1 text-sm text-muted">
            <Clock className="size-3.5" aria-hidden />
            <TimeAgo iso={job.postedAt} />
          </p>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------------------------- "how it works" picture */
function HowScene({ who, job, company }: { who: 'seeker' | 'employer'; job: Job | undefined; company: Company | undefined }) {
  const { d, locale } = useI18n();
  const title = job ? tx(job.title, locale) : '';
  return (
    <div aria-hidden className="relative mx-auto aspect-[6/5] w-full max-w-xl overflow-hidden rounded-[2rem] bg-brand-soft">
      <span className="dots absolute top-5 right-5 size-24 text-brand/25" />
      <span className="absolute -bottom-[38%] left-1/2 aspect-square w-[92%] -translate-x-1/2 rounded-full bg-[linear-gradient(160deg,#d3c9ff,#8f7bff)]" />
      <Sparkle className="absolute top-[12%] left-[44%] w-[5%] text-accent" />
      <Person
        key={who}
        look={who === 'seeker' ? people.it : people.manager}
        className="animate-pop absolute bottom-0 left-1/2 w-[58%] -translate-x-1/2"
      />

      {who === 'seeker' ? (
        <>
          <div key="s1" className={cn(floatCard, 'animate-pop top-[9%] left-[5%] w-[46%] p-3 sm:p-3.5')}>
            <div className="flex items-center gap-2.5">
              <CompanyMark company={company} size={34} />
              <div className="min-w-0">
                <p className="truncate text-[13px] leading-snug font-semibold sm:text-[15px]">{title}</p>
                <p className="truncate text-[12px] text-[#5f5b80] sm:text-[13px]">{job ? districtName(job.districtId, locale) : ''}</p>
              </div>
            </div>
            <span className="mt-2.5 block rounded-lg bg-[#5b3df5] py-1.5 text-center text-[12px] font-semibold text-white sm:text-[13px]">
              {d.job.applyNow}
            </span>
          </div>
          <div key="s2" className={cn(floatCard, 'animate-pop right-[5%] bottom-[14%] flex items-center gap-2 p-2.5 pr-4 [animation-delay:120ms]')}>
            <CircleCheck className="size-7 shrink-0 text-[#1f8a4c]" />
            <span className="text-[13px] font-semibold sm:text-[15px]">{d.job.sent}</span>
          </div>
        </>
      ) : (
        <>
          <div key="e1" className={cn(floatCard, 'animate-pop top-[9%] left-[5%] w-[48%] space-y-2 p-3 sm:p-3.5')}>
            {(['shortlisted', 'interview', 'offered'] as const).map((status, i) => (
              <div key={status} className="flex items-center gap-2">
                <Bubble look={[people.it, people.sales, people.design][i]} tint={tints[[0, 4, 2][i]]} className="w-8 shrink-0 shadow-none ring-2" />
                <span className="h-1.5 min-w-0 flex-1 rounded-full bg-[#e4e1f3]" />
                <Badge tone={statusTone[status]} className="text-[11px] sm:text-[13px]">
                  {d.enums.appStatus[status]}
                </Badge>
              </div>
            ))}
          </div>
          <div key="e2" className={cn(floatCard, 'animate-pop right-[5%] bottom-[14%] max-w-[46%] p-2.5 px-3.5 [animation-delay:120ms]')}>
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1f8a4c] sm:text-[13px]">
              <span className="size-2 rounded-full bg-[#1f8a4c]" /> {d.enums.jobStatus.active}
            </p>
            <p className="truncate text-[13px] font-semibold sm:text-[15px]">{title}</p>
          </div>
        </>
      )}
    </div>
  );
}

export function HomeView() {
  const { d, locale, href } = useI18n();
  const router = useRouter();
  const jobs = usePublicJobs();
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const plans = useStore((s) => s.plans);
  const [q, setQ] = useState('');
  const [district, setDistrict] = useState('');
  const [type, setType] = useState<JobType | 'all'>('all');
  const [who, setWho] = useState<'seeker' | 'employer'>('seeker');

  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const count = (key: 'categoryId' | 'districtId' | 'companyId') => {
    const m = new Map<string, number>();
    jobs.forEach((j) => m.set(j[key], (m.get(j[key]) ?? 0) + 1));
    return m;
  };
  const byCategory = useMemo(() => count('categoryId'), [jobs]); // eslint-disable-line react-hooks/exhaustive-deps
  const byDistrict = useMemo(() => count('districtId'), [jobs]); // eslint-disable-line react-hooks/exhaustive-deps
  const byCompany = useMemo(() => count('companyId'), [jobs]); // eslint-disable-line react-hooks/exhaustive-deps

  const ranked = useMemo(
    () => [...jobs].sort((a, b) => Number(b.featured) - Number(a.featured) || b.postedAt.localeCompare(a.postedAt)),
    [jobs],
  );
  const shown = useMemo(() => ranked.filter((j) => type === 'all' || j.type === type).slice(0, 6), [ranked, type]);
  const hiring = useMemo(
    () => companies.filter((c) => c.status === 'active' && (byCompany.get(c.id) ?? 0) > 0),
    [companies, byCompany],
  );
  const activePlans = plans.filter((p) => p.active);
  const lowestPrice = Math.min(...activePlans.map((p) => p.price), Infinity);
  const lead = ranked[0];
  const sample = jobs.find((j) => j.id === 'j13') ?? jobs[0];
  const tracked = ranked.slice(1, 4);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (district) p.set('district', district);
    const query = p.toString();
    router.push(href(`/jobs${query ? `?${query}` : ''}`));
  };

  const stats = [
    { n: jobs.length, label: d.home.statJobs },
    { n: hiring.length, label: d.home.statCompanies },
    { n: districts.length, label: d.home.statDistricts },
  ];
  const jobCount = (n: number) => (n === 1 ? d.home.jobsCountOne : fmt(d.home.jobsCount, { n }));
  const steps = who === 'seeker' ? d.home.seekerSteps : d.home.employerSteps;

  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="hero-bg relative overflow-hidden text-on-deep">
        <div className="container-page grid items-center gap-x-10 gap-y-12 pt-10 pb-28 md:pt-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:pb-32">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5 text-sm font-semibold ring-1 ring-white/15">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-ink">
                <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
              </span>
              {d.home.freeNote}
            </p>
            <h1 className="display hero-split mt-5">
              <span className="block">{d.home.heroLead}</span>
              <span className="relative inline-block pb-3 text-accent">
                {d.home.heroMark}
                <Squiggle className="absolute bottom-0 left-0 h-3 w-full" />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-on-deep-muted">{d.home.heroSub}</p>

            <form
              onSubmit={submit}
              role="search"
              className="mt-8 flex max-w-2xl flex-col gap-1 rounded-3xl bg-surface p-2 text-ink shadow-pop md:flex-row md:items-center md:rounded-full md:pl-5"
            >
              <label className="flex flex-1 items-center gap-2.5 px-3 md:px-0">
                <Search className="size-5 shrink-0 text-muted" aria-hidden />
                <span className="sr-only">{d.home.keyword}</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={d.home.keyword}
                  className="h-12 w-full min-w-0 bg-transparent text-base outline-none"
                />
              </label>
              <span aria-hidden className="mx-3 h-px bg-line md:mx-1 md:h-7 md:w-px" />
              <label className="flex items-center gap-2.5 px-3 md:w-44 md:px-2">
                <MapPin className="size-5 shrink-0 text-muted" aria-hidden />
                <span className="sr-only">{d.common.district}</span>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-12 w-full min-w-0 appearance-none bg-transparent text-base outline-none"
                >
                  <option value="">{d.home.anyDistrict}</option>
                  {districts.map((x) => (
                    <option key={x.id} value={x.id}>
                      {tx(x.name, locale)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className={buttonClass({ size: 'lg' }, 'md:rounded-full')}>
                {d.home.searchBtn}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-on-deep-muted">
              <span>{d.home.popular}</span>
              {d.home.popularTerms.map((term) => (
                <Link
                  key={term}
                  href={`/jobs?q=${encodeURIComponent(term)}`}
                  className="rounded-full bg-white/10 px-3 py-1 font-medium text-on-deep ring-1 ring-white/10 hover:bg-accent hover:text-accent-ink"
                >
                  {term}
                </Link>
              ))}
            </div>

            <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="wordmark tnum text-4xl">{s.n}</dd>
                  <dt className="mt-1.5 text-sm text-on-deep-muted">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <HeroScene job={lead} company={lead ? companyById.get(lead.companyId) : undefined} />
        </div>
      </section>

      {/* ---------------------------------------------------- employers strip */}
      <section className="container-page relative z-10 -mt-14" aria-labelledby="hiring-title">
        <div className="grid items-center gap-x-8 gap-y-4 rounded-3xl border border-line bg-surface p-5 shadow-lift md:grid-cols-[auto_minmax(0,1fr)] md:px-8 md:py-6">
          <div>
            <h2 id="hiring-title" className="text-lg leading-snug font-semibold">
              {d.home.companiesTitle}
            </h2>
            <Link href="/companies" className="text-[15px] font-semibold text-brand hover:underline">
              {d.home.allCompanies}
            </Link>
          </div>
          <div className="marquee marquee-mask overflow-hidden">
            <div className="animate-marquee flex w-max">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-9 pr-9">
                  {hiring.map((company) => (
                    <li key={company.id}>
                      <Link
                        href={`/companies/${company.slug}`}
                        tabIndex={copy === 1 ? -1 : undefined}
                        className="flex items-center gap-2.5 text-[17px] font-semibold whitespace-nowrap hover:text-brand"
                      >
                        <CompanyMark company={company} size={38} />
                        {company.name}
                        {company.verified && <BadgeCheck className="size-4 text-brand" aria-label={d.common.verified} />}
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- fields */}
      <section className="container-page py-16 md:py-20">
        <header className="mx-auto max-w-2xl text-center">
          <h2 className={h2}>{d.home.fieldsTitle}</h2>
          <p className="mt-3 text-lg text-muted">{d.home.fieldsSub}</p>
        </header>
        <ul aria-label={d.home.archesLabel} className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-6">
          {categories.map((category) => {
            const [from, to] = tintFor(category.id);
            return (
              <li key={category.id}>
                <Link
                  href={`/jobs?category=${category.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface px-4 pt-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-lift"
                >
                  <span className="text-[17px] leading-snug font-semibold group-hover:text-brand">{tx(category.name, locale)}</span>
                  <span className="tnum mt-1 text-sm text-muted">{jobCount(byCategory.get(category.id) ?? 0)}</span>
                  <ArchPerson
                    look={lookFor(category.id)}
                    from={from}
                    to={to}
                    className="mx-auto mt-auto w-[94%] pt-3"
                    archClassName="h-[72%] transition-[height] duration-300 group-hover:h-[78%]"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------- featured jobs */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-16 md:py-20">
          <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
            <div>
              <h2 className={h2}>{d.home.featuredTitle}</h2>
              <p className="mt-3 text-lg text-muted">{d.home.featuredSub}</p>
            </div>
            <div className="scroll-clean -mx-1 max-w-full overflow-x-auto px-1">
              <Segmented
                label={d.job.type}
                value={type}
                onChange={setType}
                options={[{ value: 'all' as const, label: d.common.all }, ...JOB_TYPES.map((t) => ({ value: t, label: d.enums.jobType[t] }))]}
                className="whitespace-nowrap"
              />
            </div>
          </header>
          {shown.length > 0 ? (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((job) => (
                <li key={job.id}>
                  <JobCard job={job} company={companyById.get(job.companyId)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 rounded-3xl border border-dashed border-line-strong p-10 text-center text-muted">{d.common.noResults}</p>
          )}
          <div className="mt-9 text-center">
            <Link href="/jobs" className={buttonClass({ variant: 'brand', size: 'lg' })}>
              {fmt(d.home.browseAll, { n: jobs.length })}
            </Link>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- how it works */}
      <section className="container-page grid items-center gap-x-14 gap-y-10 py-16 md:py-20 lg:grid-cols-2">
        <HowScene who={who} job={lead} company={lead ? companyById.get(lead.companyId) : undefined} />
        <div>
          <h2 className={h2}>{d.home.howTitle}</h2>
          <div className="scroll-clean mt-6 max-w-full overflow-x-auto">
            <Segmented
              label={d.home.howTitle}
              value={who}
              onChange={setWho}
              options={[
                { value: 'seeker', label: d.faq.seekers },
                { value: 'employer', label: d.faq.employers },
              ]}
              className="whitespace-nowrap"
            />
          </div>
          <ol key={who} className="mt-7 space-y-5">
            {steps.map((step, i) => (
              <li key={step.title} className="animate-rise flex gap-4" style={{ animationDelay: `${i * 60}ms` }}>
                <span className="wordmark tnum grid size-11 shrink-0 place-items-center rounded-2xl bg-brand text-lg text-[var(--on-brand)]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href={who === 'seeker' ? '/register' : '/pricing'} className={buttonClass({ size: 'lg' }, 'mt-8')}>
            {who === 'seeker' ? d.home.seekerCta : d.home.employerCta}
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------- application tracker */}
      <section className="container-page pb-16 md:pb-20">
        <div className="grid items-center gap-x-12 gap-y-10 rounded-[2rem] bg-[linear-gradient(135deg,var(--brand-soft),var(--accent-soft))] p-6 md:p-12 lg:grid-cols-2">
          <div>
            <h2 className={h2}>{d.home.trackTitle}</h2>
            <p className="mt-4 max-w-lg text-lg text-muted">{d.home.trackBody}</p>
            <ul className="mt-6 space-y-3">
              {d.home.trackPoints.map((point) => (
                <li key={point} className="flex gap-3 font-medium">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-[var(--on-brand)]">
                    <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/register" className={buttonClass({ variant: 'brand', size: 'lg' }, 'mt-8')}>
              {d.home.seekerCta}
            </Link>
          </div>

          <div aria-hidden className="relative mx-auto w-full max-w-md pt-32">
            <Person look={people.support} className="absolute top-0 right-6 w-48" />
            <div className="relative rounded-3xl border border-line bg-surface p-5 shadow-pop">
              <p className="text-lg font-semibold">{d.seeker.nav.applications}</p>
              <ul className="mt-3 divide-y divide-line">
                {tracked.map((job, i) => {
                  const status = (['interview', 'shortlisted', 'applied'] as const)[i];
                  return (
                    <li key={job.id} className="flex items-center gap-3 py-3">
                      <CompanyMark company={companyById.get(job.companyId)} size={38} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] leading-snug font-semibold">{tx(job.title, locale)}</p>
                        <p className="truncate text-sm text-muted">{companyById.get(job.companyId)?.name}</p>
                      </div>
                      <Badge tone={statusTone[status]}>{d.enums.appStatus[status]}</Badge>
                    </li>
                  );
                })}
              </ul>
              <ol className="mt-3 grid grid-cols-4 gap-1.5">
                {STAGES.map((stage, i) => (
                  <li key={stage} className="min-w-0">
                    <span className={cn('block h-1.5 rounded-full', i < 3 ? 'bg-brand' : 'bg-line')} />
                    <span className={cn('mt-1.5 block truncate text-[12px] font-medium', i < 3 ? 'text-ink' : 'text-muted')}>
                      {d.enums.appStatus[stage]}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- places */}
      <section className="container-page pb-16 md:pb-20">
        <h2 className={h2}>{d.home.placesTitle}</h2>
        <p className="mt-3 text-lg text-muted">{d.home.placesSub}</p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-4">
          {PLACES.map((place, i) => (
            <Link
              key={place.id}
              href={`/jobs?district=${place.id}`}
              className={`group relative block overflow-hidden rounded-3xl ${i === 0 ? 'col-span-2 md:row-span-2' : ''}`}
            >
              <Photo
                id={place.photo}
                alt=""
                ratio={i === 0 ? 0.8 : 0.75}
                sizes={i === 0 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
                className={i === 0 ? 'h-full min-h-56 md:min-h-[26rem]' : 'h-full min-h-40 md:min-h-0'}
                imgClassName="transition-transform duration-700 group-hover:scale-105"
              />
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-[rgb(14_9_52/0.88)] via-transparent to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                <span className={`block font-semibold ${i === 0 ? 'display text-3xl md:text-4xl' : 'text-lg'}`}>
                  {districtName(place.id, locale)}
                </span>
                <span className="tnum mt-1 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-sm font-medium backdrop-blur-sm">
                  {jobCount(byDistrict.get(place.id) ?? 0)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------ three languages */}
      <section className="border-y border-line bg-surface">
        <div className="container-page grid items-center gap-x-12 gap-y-10 py-16 md:py-20 lg:grid-cols-2">
          <div>
            <h2 className={h2}>{d.home.langTitle}</h2>
            <p className="mt-4 max-w-lg text-lg text-muted">{d.home.langBody}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-[15px] font-medium">{d.home.langSwitch}</span>
              <LocaleSwitcher tone="light" />
            </div>
          </div>
          {sample && (
            <div className="space-y-4">
              {locales.map((l, i) => (
                <div key={l} lang={l} className="flex items-end gap-3" style={{ marginInlineStart: `${i * 7}%` }}>
                  <Bubble
                    look={[people.sales, people.manager, people.education][i]}
                    tint={tints[[4, 0, 2][i]]}
                    className="w-14 shrink-0 sm:w-16"
                  />
                  <div className="min-w-0 flex-1 rounded-3xl rounded-bl-md border border-line bg-bg px-5 py-3.5">
                    <p className="flex items-center justify-between gap-3 text-[15px] font-semibold text-brand">
                      {HELLO[l]}
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[13px] text-brand-strong">{localeMeta[l].native}</span>
                    </p>
                    <p className="mt-1 truncate text-lg leading-snug font-semibold">{sample.title[l]}</p>
                    <p className="truncate text-[15px] text-muted">
                      {companyById.get(sample.companyId)?.name}, {districtName(sample.districtId, l)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------------- pricing */}
      <section className="container-page py-16 md:py-20">
        <div className="grid items-end gap-x-10 overflow-hidden rounded-[2rem] bg-accent-soft md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="p-6 md:p-12">
            <h2 className={cn(h2, 'max-w-2xl')}>{d.home.priceTitle}</h2>
            <p className="mt-4 max-w-xl text-lg text-muted">
              {fmt(d.home.priceBody, { price: Number.isFinite(lowestPrice) ? money(lowestPrice, locale) : '' })}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {activePlans.map((plan) => (
                <li key={plan.id} className="rounded-2xl border border-line bg-surface px-4 py-2.5">
                  <span className="block text-sm text-muted">{tx(plan.name, locale)}</span>
                  <span className="tnum font-semibold">{money(plan.price, locale)}</span>{' '}
                  <span className="text-sm text-muted">{plan.billing === 'post' ? d.common.perPost : d.common.perMonth}</span>
                </li>
              ))}
            </ul>
            <Link href="/pricing" className={buttonClass({ size: 'lg' }, 'mt-7')}>
              {d.home.employerCta}
            </Link>
          </div>
          <div className="self-end px-8 md:pr-10 md:pl-0">
            <ArchPerson look={people.finance} from="#ffd98a" to="#ff9a2e" className="mx-auto w-56 md:w-full" archClassName="h-[80%]" />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ faq */}
      <section className="container-page grid gap-x-12 gap-y-8 pb-16 md:pb-20 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <div>
          <h2 className={h2}>{d.faq.title}</h2>
          <p className="mt-3 text-lg text-muted">{d.faq.sub}</p>
          <div className="mt-7 flex items-center gap-4 rounded-3xl border border-line bg-surface p-4">
            <Bubble look={people.support} tint={tints[5]} className="w-16 shrink-0 shadow-none" />
            <div>
              <p className="font-semibold">{d.faq.more}</p>
              <Link href="/contact" className="text-[15px] font-semibold text-brand hover:underline">
                {d.faq.contact}
              </Link>
            </div>
          </div>
        </div>
        <div>
          <Faq items={d.faq.seekerItems} />
          <Link href="/faq" className={buttonClass({ variant: 'outline' }, 'mt-5')}>
            {d.common.viewAll}
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------ final cta */}
      <section className="container-page pb-16 md:pb-20">
        <div className="hero-bg relative grid items-end gap-x-8 overflow-hidden rounded-[2.25rem] text-on-deep lg:grid-cols-[minmax(0,1fr)_auto]">
          <span aria-hidden className="dots absolute top-6 right-6 size-24 text-white/20" />
          <div className="p-7 md:p-14">
            <h2 className="display section-title max-w-xl">{d.home.finalTitle}</h2>
            <p className="mt-4 max-w-lg text-lg text-on-deep-muted">{d.home.finalBody}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass({ size: 'lg' })}>
                {d.home.seekerCta}
              </Link>
              <Link href="/jobs" className={buttonClass({ variant: 'onDeep', size: 'lg' })}>
                {d.nav.jobs}
              </Link>
            </div>
          </div>
          <div aria-hidden className="flex items-end justify-center px-6 lg:pr-12 lg:pl-0">
            <Person look={people.logistics} className="-mr-7 w-28 sm:w-36" />
            <Person look={people.apparel} className="relative z-10 w-36 sm:w-48" />
            <Person look={people.agriculture} className="-ml-7 w-28 sm:w-36" />
          </div>
        </div>
      </section>
    </>
  );
}
