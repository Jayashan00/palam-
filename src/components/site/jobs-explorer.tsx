'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { districtName } from '@/data/describe';
import { districts } from '@/data/seed';
import { fmt, tx } from '@/i18n/config';
import { money } from '@/lib/format';
import {
  countActive,
  emptyFilters,
  filterJobs,
  filtersToQuery,
  jobTypes,
  levels,
  workModes,
  type JobFilters,
  type JobSort,
} from '@/lib/search';
import { usePublicJobs, useStore } from '@/lib/store';
import { Link, useI18n } from '../i18n';
import { Modal } from '../overlay';
import { Button, buttonClass, Checkbox, EmptyState, Field, Pagination, Select } from '../ui';
import { JobRow } from './job-row';

const PAGE_SIZE = 10;
const SALARY_STEPS = [50000, 100000, 150000, 200000, 300000];

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function FilterForm({ f, set }: { f: JobFilters; set: (patch: Partial<JobFilters>) => void }) {
  const { d, locale } = useI18n();
  const categories = useStore((s) => s.categories);
  return (
    <div className="space-y-6">
      <Field label={d.jobs.category}>
        <Select value={f.category} onChange={(e) => set({ category: e.target.value })}>
          <option value="">{d.jobs.anyCategory}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {tx(c.name, locale)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={d.jobs.district}>
        <Select value={f.district} onChange={(e) => set({ district: e.target.value })}>
          <option value="">{d.jobs.anyDistrict}</option>
          {districts.map((x) => (
            <option key={x.id} value={x.id}>
              {tx(x.name, locale)}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{d.jobs.type}</legend>
        {jobTypes.map((t) => (
          <Checkbox key={t} checked={f.types.includes(t)} onChange={() => set({ types: toggle(f.types, t) })}>
            {d.enums.jobType[t]}
          </Checkbox>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{d.jobs.mode}</legend>
        {workModes.map((m) => (
          <Checkbox key={m} checked={f.modes.includes(m)} onChange={() => set({ modes: toggle(f.modes, m) })}>
            {d.enums.mode[m]}
          </Checkbox>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{d.jobs.level}</legend>
        {levels.map((l) => (
          <Checkbox key={l} checked={f.levels.includes(l)} onChange={() => set({ levels: toggle(f.levels, l) })}>
            {d.enums.level[l]}
          </Checkbox>
        ))}
      </fieldset>
      <Field label={d.jobs.salary}>
        <Select value={f.minSalary} onChange={(e) => set({ minSalary: Number(e.target.value) })}>
          <option value={0}>{d.jobs.anySalary}</option>
          {SALARY_STEPS.map((s) => (
            <option key={s} value={s}>
              {money(s, locale)}+
            </option>
          ))}
        </Select>
      </Field>
      <Field label={d.jobs.posted}>
        <Select value={f.days} onChange={(e) => set({ days: Number(e.target.value) })}>
          <option value={0}>{d.jobs.anyTime}</option>
          <option value={1}>{d.jobs.last24}</option>
          <option value={7}>{d.jobs.last7}</option>
          <option value={30}>{d.jobs.last30}</option>
        </Select>
      </Field>
      <Checkbox checked={f.featured} onChange={(v) => set({ featured: v })}>
        {d.jobs.featuredOnly}
      </Checkbox>
    </div>
  );
}

export function JobsExplorer({ initial }: { initial: JobFilters }) {
  const { d, locale } = useI18n();
  const pathname = usePathname();
  const jobs = usePublicJobs();
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const [f, setF] = useState<JobFilters>(initial);
  const [sheet, setSheet] = useState(false);

  const set = (patch: Partial<JobFilters>) => setF((prev) => ({ ...prev, page: 1, ...patch }));

  // keep the address bar shareable without a server round trip
  useEffect(() => {
    window.history.replaceState(null, '', `${pathname}${filtersToQuery(f)}`);
  }, [f, pathname]);

  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const results = useMemo(() => filterJobs(jobs, companies, categories, f), [jobs, companies, categories, f]);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(f.page, pageCount);
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const active = countActive(f);

  const chips: { label: string; clear: Partial<JobFilters> }[] = [
    ...(f.q ? [{ label: `“${f.q}”`, clear: { q: '' } }] : []),
    ...(f.category ? [{ label: tx(categories.find((c) => c.id === f.category)?.name, locale), clear: { category: '' } }] : []),
    ...(f.district ? [{ label: districtName(f.district, locale), clear: { district: '' } }] : []),
    ...f.types.map((t) => ({ label: d.enums.jobType[t], clear: { types: f.types.filter((x) => x !== t) } })),
    ...f.modes.map((m) => ({ label: d.enums.mode[m], clear: { modes: f.modes.filter((x) => x !== m) } })),
    ...f.levels.map((l) => ({ label: d.enums.level[l], clear: { levels: f.levels.filter((x) => x !== l) } })),
    ...(f.minSalary ? [{ label: `${money(f.minSalary, locale)}+`, clear: { minSalary: 0 } }] : []),
    ...(f.days ? [{ label: f.days === 1 ? d.jobs.last24 : f.days === 7 ? d.jobs.last7 : d.jobs.last30, clear: { days: 0 } }] : []),
    ...(f.featured ? [{ label: d.common.featured, clear: { featured: false } }] : []),
  ];

  return (
    <>
      <section className="hero-bg text-on-deep">
        <div className="container-page py-8 md:py-12">
          <h1 className="display text-4xl md:text-5xl">{d.jobs.title}</h1>
          <label className="mt-6 flex max-w-2xl items-center gap-3 rounded-full bg-surface py-1.5 pr-2 pl-5 text-ink shadow-pop">
            <Search className="size-5 shrink-0 text-muted" aria-hidden />
            <span className="sr-only">{d.jobs.keyword}</span>
            <input
              type="search"
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder={d.jobs.keywordPh}
              className="h-11 w-full min-w-0 bg-transparent text-base outline-none"
            />
          </label>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 md:py-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[17px]">{d.common.filters}</h2>
              {active > 0 && (
                <button type="button" onClick={() => setF({ ...emptyFilters, sort: f.sort })} className="text-sm font-semibold text-brand hover:underline">
                  {d.common.clearFilters}
                </button>
              )}
            </div>
            <FilterForm f={f} set={set} />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="tnum text-[15px] font-semibold" aria-live="polite">
              {results.length === 1 ? d.jobs.foundOne : fmt(d.jobs.found, { n: results.length })}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setSheet(true)}>
                <SlidersHorizontal className="size-4" /> {d.common.filters}
                {active > 0 && <span className="tnum rounded-full bg-accent px-1.5 text-xs text-accent-ink">{active}</span>}
              </Button>
              <label className="flex items-center gap-2 text-sm text-muted">
                <span className="hidden sm:inline">{d.common.sortBy}</span>
                <Select
                  aria-label={d.common.sortBy}
                  value={f.sort}
                  onChange={(e) => set({ sort: e.target.value as JobSort })}
                  className="h-9 w-44 text-sm"
                >
                  <option value="newest">{d.jobs.sortNewest}</option>
                  <option value="salary">{d.jobs.sortSalary}</option>
                  <option value="deadline">{d.jobs.sortDeadline}</option>
                </Select>
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => set(chip.clear)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface py-1 pr-2 pl-3 text-sm font-medium hover:border-brand"
                >
                  {chip.label} <X className="size-3.5 text-muted" aria-label={d.common.remove} />
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
            {visible.length ? (
              <div className="divide-y divide-line">
                {visible.map((job) => (
                  <JobRow key={job.id} job={job} company={companyById.get(job.companyId)} />
                ))}
              </div>
            ) : (
              <EmptyState
                title={d.jobs.emptyTitle}
                body={d.jobs.emptyBody}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="outline" onClick={() => setF(emptyFilters)}>
                      {d.common.clearFilters}
                    </Button>
                    <Link href="/seeker/alerts" className={buttonClass({ variant: 'brand' })}>
                      {d.home.alertCta}
                    </Link>
                  </div>
                }
              />
            )}
          </div>

          <div className="mt-6 flex justify-center">
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={(p) => {
                setF((prev) => ({ ...prev, page: p }));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>

      <Modal
        open={sheet}
        onClose={() => setSheet(false)}
        title={d.common.filters}
        side
        footer={
          <>
            <Button variant="outline" onClick={() => setF({ ...emptyFilters, sort: f.sort })}>
              {d.common.clearFilters}
            </Button>
            <Button onClick={() => setSheet(false)}>{fmt(d.jobs.showResults, { n: results.length })}</Button>
          </>
        }
      >
        <FilterForm f={f} set={set} />
      </Modal>
    </>
  );
}
