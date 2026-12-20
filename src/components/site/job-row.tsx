'use client';

import { BadgeCheck, Bookmark, BookmarkCheck, Clock, Flame, MapPin, Star } from 'lucide-react';
import { districtName } from '@/data/describe';
import type { Company, Job } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { salaryRange } from '@/lib/format';
import { useMe, useStore } from '@/lib/store';
import { CompanyMark, TimeAgo } from '../brand';
import { Link, useI18n } from '../i18n';
import { toast } from '../overlay';
import { Badge } from '../ui';

export function SaveButton({ jobId, className }: { jobId: string; className?: string }) {
  const { d } = useI18n();
  const me = useMe();
  const saved = useStore((s) => s.saved);
  const toggleSave = useStore((s) => s.toggleSave);
  const isSaved = !!me && saved.some((x) => x.userId === me.id && x.jobId === jobId);

  const onClick = () => {
    if (!me || me.role !== 'seeker') {
      toast(d.jobs.loginToSave, 'info');
      return;
    }
    toast(toggleSave(jobId) ? d.jobs.savedToast : d.jobs.unsavedToast);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSaved}
      aria-label={isSaved ? d.jobs.unsave : d.jobs.save}
      title={isSaved ? d.jobs.unsave : d.jobs.save}
      className={cn(
        'inline-grid size-10 shrink-0 place-items-center rounded-full border transition-colors',
        isSaved
          ? 'border-accent bg-accent-soft text-[var(--warn)]'
          : 'border-line text-muted hover:border-brand hover:text-brand',
        className,
      )}
    >
      {isSaved ? <BookmarkCheck className="size-[18px]" /> : <Bookmark className="size-[18px]" />}
    </button>
  );
}

/** One vacancy as a row: the classifieds column, redrawn. */
export function JobRow({
  job,
  company,
  compact = false,
  className,
}: {
  job: Job;
  company: Company | undefined;
  compact?: boolean;
  className?: string;
}) {
  const { d, locale } = useI18n();
  return (
    <article
      className={cn(
        'group relative flex gap-4 px-4 py-4 transition-colors hover:bg-surface-2 sm:px-5',
        job.featured && 'before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-full before:bg-accent',
        className,
      )}
    >
      <CompanyMark company={company} size={compact ? 42 : 48} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="min-w-0 text-[17px] leading-snug font-semibold">
            <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 hover:text-brand">
              {tx(job.title, locale)}
            </Link>
          </h3>
          <p className="tnum shrink-0 text-[15px] font-semibold text-ink">
            {job.showSalary ? salaryRange(job.salaryMin, job.salaryMax, locale) : <span className="font-medium text-muted">{d.jobs.negotiable}</span>}
          </p>
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[15px] text-muted">
          <span className="inline-flex items-center gap-1">
            {company?.name}
            {company?.verified && <BadgeCheck className="size-4 text-brand" aria-label={d.common.verified} />}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden />
            {districtName(job.districtId, locale)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            <TimeAgo iso={job.postedAt} />
          </span>
        </p>
        {!compact && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge>{d.enums.jobType[job.type]}</Badge>
            <Badge>{d.enums.mode[job.mode]}</Badge>
            <Badge>{d.enums.level[job.level]}</Badge>
            {job.openings > 1 && <Badge tone="brand">{fmt(d.jobs.openings, { n: job.openings })}</Badge>}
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
        )}
      </div>
      <SaveButton jobId={job.id} className="relative z-10 self-center" />
    </article>
  );
}
