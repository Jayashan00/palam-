'use client';

import { Eye, Pause, Pencil, Play, Plus, Star, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DateText } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { Link, useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { Badge, buttonClass, IconButton, Select, statusTone } from '@/components/ui';
import type { Job, JobStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { num } from '@/lib/format';
import { useMyCompany, useStore } from '@/lib/store';

export default function EmployerJobs() {
  const { d, locale } = useI18n();
  const t = d.employer.jobs;
  const company = useMyCompany();
  const jobs = useStore((s) => s.jobs);
  const applications = useStore((s) => s.applications);
  const categories = useStore((s) => s.categories);
  const setJobStatus = useStore((s) => s.setJobStatus);
  const setJobFeatured = useStore((s) => s.setJobFeatured);
  const deleteJob = useStore((s) => s.deleteJob);
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [target, setTarget] = useState<Job | null>(null);

  const rows = useMemo(
    () => jobs.filter((j) => j.companyId === company?.id && (!status || j.status === status)),
    [jobs, company?.id, status],
  );
  const applicantCount = (id: string) => applications.filter((a) => a.jobId === id).length;

  const columns: Column<Job>[] = [
    {
      id: 'title',
      header: t.title,
      sort: (j) => tx(j.title, locale),
      cell: (j) => (
        <div className="min-w-48">
          <p className="flex flex-wrap items-center gap-1.5 font-semibold">
            {tx(j.title, locale)}
            {j.featured && (
              <Badge tone="accent">
                <Star className="size-3" aria-hidden /> {d.common.featured}
              </Badge>
            )}
          </p>
          <p className="text-sm text-muted">{tx(categories.find((c) => c.id === j.categoryId)?.name, locale)}</p>
        </div>
      ),
    },
    { id: 'status', header: d.common.status, sort: (j) => j.status, cell: (j) => <Badge tone={statusTone[j.status]}>{d.enums.jobStatus[j.status]}</Badge> },
    {
      id: 'applicants',
      header: t.applicants,
      align: 'right',
      sort: (j) => applicantCount(j.id),
      cell: (j) => (
        <Link href={`/employer/applicants?job=${j.id}`} className="tnum inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
          <Users className="size-4" aria-hidden /> {applicantCount(j.id)}
        </Link>
      ),
    },
    { id: 'views', header: t.views, align: 'right', sort: (j) => j.views, cell: (j) => <span className="tnum">{num(j.views)}</span> },
    { id: 'posted', header: t.posted, sort: (j) => j.postedAt, cell: (j) => <DateText iso={j.postedAt} year={false} className="tnum whitespace-nowrap" /> },
    { id: 'closes', header: t.closes, sort: (j) => j.deadline, cell: (j) => <DateText iso={j.deadline} year={false} className="tnum whitespace-nowrap" /> },
    {
      id: 'actions',
      header: d.common.actions,
      align: 'right',
      cell: (j) => (
        <div className="flex justify-end">
          <Link href={`/jobs/${j.slug}`} aria-label={t.viewPublic} title={t.viewPublic} className="inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-brand-strong">
            <Eye className="size-4" />
          </Link>
          <Link href={`/employer/jobs/${j.id}`} aria-label={d.common.edit} title={d.common.edit} className="inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-brand-strong">
            <Pencil className="size-4" />
          </Link>
          {j.status === 'active' && (
            <IconButton label={t.pause} onClick={() => setJobStatus(j.id, 'paused')}>
              <Pause className="size-4" />
            </IconButton>
          )}
          {(j.status === 'paused' || j.status === 'closed') && (
            <IconButton label={t.resume} tone="success" onClick={() => setJobStatus(j.id, 'active')}>
              <Play className="size-4" />
            </IconButton>
          )}
          <IconButton
            label={j.featured ? t.unfeature : t.feature}
            disabled={j.status !== 'active'}
            onClick={() => {
              if (setJobFeatured(j.id, !j.featured)) {
                if (!j.featured) toast(t.featuredOk);
              } else toast(t.noFeatureCredits, 'error');
            }}
          >
            <Star className={j.featured ? 'size-4 fill-accent text-accent' : 'size-4'} />
          </IconButton>
          <IconButton label={d.common.delete} tone="danger" onClick={() => setTarget(j)}>
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <DashHeader
        title={d.employer.nav.jobs}
        sub={t.sub}
        actions={
          <Link href="/employer/jobs/new" className={buttonClass()}>
            <Plus className="size-4" /> {d.employer.nav.post}
          </Link>
        }
      />
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(j) => j.id}
        searchText={(j) => `${j.title.en} ${j.title.si} ${j.title.ta} ${j.skills.join(' ')}`}
        initialSort={{ id: 'posted', dir: 'desc' }}
        emptyTitle={status ? undefined : t.empty}
        emptyBody={status ? undefined : t.emptyBody}
        toolbar={
          <Select aria-label={d.common.status} value={status} onChange={(e) => setStatus(e.target.value as JobStatus | '')} className="h-10 w-44 text-sm">
            <option value="">{d.admin.jobs.allStatuses}</option>
            {(['active', 'pending', 'paused', 'closed', 'rejected'] as const).map((s) => (
              <option key={s} value={s}>
                {d.enums.jobStatus[s]}
              </option>
            ))}
          </Select>
        }
      />
      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target ? tx(target.title, locale) : '' })}
        body={t.deleteBody}
        onConfirm={() => {
          if (target) deleteJob(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
