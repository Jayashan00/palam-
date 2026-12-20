'use client';

import {
  BadgeCheck,
  Banknote,
  Briefcase,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Laptop,
  MapPin,
  Share2,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { describeJob, districtName } from '@/data/describe';
import { fmt, tx } from '@/i18n/config';
import { dateText, num, salaryRange } from '@/lib/format';
import { useMe, usePublicJobs, useStore } from '@/lib/store';
import { Avatar, CompanyMark, DateText, TimeAgo } from '../brand';
import { Link, useI18n } from '../i18n';
import { Modal, toast } from '../overlay';
import { Badge, Button, buttonClass, EmptyState, Field, Textarea } from '../ui';
import { JobRow, SaveButton } from './job-row';

function ApplyDialog({ jobId, title, open, onClose }: { jobId: string; title: string; open: boolean; onClose: () => void }) {
  const { d } = useI18n();
  const me = useMe();
  const apply = useStore((s) => s.apply);
  const loginAs = useStore((s) => s.loginAs);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const close = () => {
    onClose();
    setTimeout(() => setSent(false), 300);
  };

  if (sent) {
    return (
      <Modal open={open} onClose={close} title={d.job.sent} size="sm">
        <div className="flex flex-col items-center py-4 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand-strong">
            <Check className="size-7" strokeWidth={3} />
          </span>
          <p className="mt-4 text-lg font-semibold">{d.job.sent}</p>
          <p className="mt-1 text-[15px] text-muted">{d.job.sentBody}</p>
          <Link href="/seeker/applications" className={buttonClass({ variant: 'brand', full: true }, 'mt-6')}>
            {d.job.track}
          </Link>
        </div>
      </Modal>
    );
  }

  if (!me || me.role !== 'seeker') {
    return (
      <Modal open={open} onClose={close} title={d.job.loginTitle} size="sm">
        <p className="text-[15px] text-muted">{me ? d.job.notSeeker : d.job.loginBody}</p>
        <div className="mt-6 grid gap-2">
          <Button onClick={() => loginAs('seeker')}>{d.job.demoSeeker}</Button>
          <Link href="/login" className={buttonClass({ variant: 'outline' })}>
            {d.nav.login}
          </Link>
          <Link href="/register" className={buttonClass({ variant: 'ghost' })}>
            {d.nav.register}
          </Link>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={fmt(d.job.applyTitle, { title })}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            {d.common.cancel}
          </Button>
          <Button
            onClick={() => {
              if (apply(jobId, note.trim())) setSent(true);
            }}
          >
            {d.job.send}
          </Button>
        </>
      }
    >
      <p className="text-sm font-medium text-muted">{d.job.applyAs}</p>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-3">
        <Avatar name={me.name} photo={me.avatar} size={44} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{me.name}</p>
          <p className="truncate text-sm text-muted">{me.headline || me.email}</p>
        </div>
      </div>
      <Field label={d.job.coverNote} className="mt-5">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={d.job.coverPh} maxLength={600} />
      </Field>
      <p className="mt-3 text-sm text-muted">{d.job.cvAttached}</p>
    </Modal>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-xl">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[17px] leading-relaxed">
            <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JobDetail({ slug }: { slug: string }) {
  const { d, locale } = useI18n();
  const me = useMe();
  const allJobs = useStore((s) => s.jobs);
  const publicJobs = usePublicJobs();
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const applications = useStore((s) => s.applications);
  const [open, setOpen] = useState(false);

  const job = allJobs.find((j) => j.slug === slug);
  const company = companies.find((c) => c.id === job?.companyId);
  const category = categories.find((c) => c.id === job?.categoryId);
  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);

  // a job that is not live is visible only to its owner and to admins
  const canSee = job && (job.status === 'active' || me?.role === 'admin' || (me?.companyId && me.companyId === job.companyId));
  if (!job || !canSee) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title={d.job.notFound}
          body={d.job.notFoundBody}
          action={
            <Link href="/jobs" className={buttonClass({ variant: 'brand' })}>
              {d.job.backToJobs}
            </Link>
          }
        />
      </div>
    );
  }

  const text = describeJob(job, company, locale);
  const title = tx(job.title, locale);
  const mine = me ? applications.find((a) => a.userId === me.id && a.jobId === job.id) : undefined;
  const isOpen = job.status === 'active';
  const similar = publicJobs.filter((j) => j.categoryId === job.categoryId && j.id !== job.id).slice(0, 3);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast(d.common.linkCopied);
      }
    } catch {}
  };

  const applyButton = mine ? (
    <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-4 py-3 text-[15px] font-semibold text-brand-strong">
      <Check className="size-4 shrink-0" strokeWidth={3} />
      {fmt(d.job.applied, { date: dateText(mine.appliedAt, locale, false) })}
    </p>
  ) : isOpen ? (
    <Button size="lg" full onClick={() => setOpen(true)}>
      {d.job.applyNow}
    </Button>
  ) : (
    <p className="rounded-xl bg-surface-2 px-4 py-3 text-[15px] font-medium text-muted">
      {job.status === 'pending' ? d.job.inReview : d.job.closed}
    </p>
  );

  const facts = [
    { icon: Briefcase, label: d.job.type, value: d.enums.jobType[job.type] },
    { icon: Laptop, label: d.job.mode, value: d.enums.mode[job.mode] },
    { icon: TrendingUp, label: d.job.level, value: d.enums.level[job.level] },
    { icon: Users, label: d.job.openings, value: num(job.openings) },
    { icon: Clock, label: d.job.postedOn, value: <DateText iso={job.postedAt} /> },
    { icon: Eye, label: d.job.views, value: num(job.views) },
  ];

  return (
    <>
      <section className="hero-bg text-on-deep">
        <div className="container-page py-8 md:py-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-on-deep-muted">
            <Link href="/jobs" className="hover:text-on-deep">
              {d.nav.jobs}
            </Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link href={`/jobs?category=${job.categoryId}`} className="hover:text-on-deep">
              {tx(category?.name, locale)}
            </Link>
          </nav>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-start">
            <CompanyMark company={company} size={68} />
            <div className="min-w-0 flex-1">
              <h1 className="display text-3xl md:text-[2.75rem]">{title}</h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[17px] text-on-deep-muted">
                {company && (
                  <Link href={`/companies/${company.slug}`} className="inline-flex items-center gap-1.5 font-medium text-on-deep hover:text-accent">
                    {company.name}
                    {company.verified && <BadgeCheck className="size-[18px] text-accent" aria-label={d.common.verified} />}
                  </Link>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden />
                  {districtName(job.districtId, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden />
                  <TimeAgo iso={job.postedAt} />
                </span>
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[d.enums.jobType[job.type], d.enums.mode[job.mode], d.enums.level[job.level]].map((label) => (
                  <span key={label} className="rounded-md bg-white/10 px-2 py-0.5 text-[13px] font-semibold">
                    {label}
                  </span>
                ))}
                {job.featured && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[13px] font-semibold text-accent-ink">
                    <Star className="size-3" aria-hidden /> {d.common.featured}
                  </span>
                )}
                {job.urgent && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[13px] font-semibold text-[#ffb3be]">
                    <Flame className="size-3" aria-hidden /> {d.common.urgent}
                  </span>
                )}
                {job.status !== 'active' && <Badge tone="warn">{d.enums.jobStatus[job.status]}</Badge>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <SaveButton jobId={job.id} className="border-white/25 text-on-deep hover:border-accent hover:text-accent" />
              <button
                type="button"
                onClick={share}
                aria-label={d.job.share}
                title={d.job.share}
                className="inline-grid size-10 place-items-center rounded-full border border-white/25 hover:border-accent hover:text-accent"
              >
                <Share2 className="size-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="space-y-10 rounded-3xl border border-line bg-surface p-6 md:p-10">
          <section>
            <h2 className="text-xl">{d.job.about}</h2>
            <p className="mt-4 max-w-[68ch] text-[17px] leading-relaxed whitespace-pre-line">{text.summary}</p>
          </section>
          <List title={d.job.responsibilities} items={text.responsibilities} />
          <List title={d.job.requirements} items={text.requirements} />
          <List title={d.job.benefits} items={text.benefits} />
          {job.skills.length > 0 && (
            <section>
              <h2 className="text-xl">{d.job.skills}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <li key={skill} className="rounded-lg bg-brand-soft px-3 py-1.5 text-[15px] font-medium text-brand-strong">
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-6">
            <p className="flex items-center gap-2 text-sm font-medium text-muted">
              <Banknote className="size-4" aria-hidden /> {d.job.salary}
            </p>
            <p className="tnum mt-1 text-2xl leading-tight font-bold">
              {job.showSalary ? salaryRange(job.salaryMin, job.salaryMax, locale) : d.jobs.negotiable}
            </p>
            <p className="mt-4 flex items-center gap-2 text-[15px]">
              <CalendarDays className="size-4 text-muted" aria-hidden />
              <span className="text-muted">{d.job.deadline}</span>
              <DateText iso={job.deadline} className="font-semibold" />
            </p>
            <div className="mt-5">{applyButton}</div>
            <p className="mt-3 text-sm text-muted">{d.job.freeNote}</p>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="text-[17px]">{d.job.overview}</h2>
            <dl className="mt-4 space-y-3.5">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 text-[15px]">
                  <dt className="flex items-center gap-2 text-muted">
                    <Icon className="size-4" aria-hidden /> {label}
                  </dt>
                  <dd className="tnum text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {company && (
            <div className="rounded-3xl border border-line bg-surface p-6">
              <h2 className="text-[17px]">{d.job.aboutCompany}</h2>
              <div className="mt-4 flex items-center gap-3">
                <CompanyMark company={company} size={46} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{company.name}</p>
                  <p className="text-sm text-muted">{fmt(d.enums.employees, { size: company.size })}</p>
                </div>
              </div>
              {tx(company.tagline, locale) && <p className="mt-3 text-[15px] text-muted">{tx(company.tagline, locale)}</p>}
              <Link href={`/companies/${company.slug}`} className={buttonClass({ variant: 'outline', size: 'sm', full: true }, 'mt-4')}>
                {d.job.viewCompany}
              </Link>
            </div>
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="container-page pb-28 lg:pb-16">
          <h2 className="display text-2xl md:text-3xl">{d.job.similar}</h2>
          <div className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {similar.map((j) => (
              <JobRow key={j.id} job={j} company={companyById.get(j.companyId)} />
            ))}
          </div>
        </section>
      )}

      {/* thumb-reach apply bar on phones */}
      {isOpen && !mine && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface p-3 pr-28 lg:hidden">
          <Button full onClick={() => setOpen(true)}>
            {d.job.applyNow}
          </Button>
        </div>
      )}

      <ApplyDialog jobId={job.id} title={title} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
