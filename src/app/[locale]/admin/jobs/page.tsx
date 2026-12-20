'use client';

import { Check, Eye, Pause, Pencil, Play, Plus, Star, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DateText } from '@/components/brand';
import { blankJob, fromJob, JobFields, toDraft, validateJob, type JobFormState } from '@/components/dashboard/job-form';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { Link, useI18n } from '@/components/i18n';
import { ConfirmDialog, Modal, toast } from '@/components/overlay';
import { Badge, Button, IconButton, Select, statusTone } from '@/components/ui';
import { districtName } from '@/data/describe';
import type { Job, JobStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { useStore } from '@/lib/store';

export default function AdminJobs() {
  const { d, locale } = useI18n();
  const t = d.admin.jobs;
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const applications = useStore((s) => s.applications);
  const saveJob = useStore((s) => s.saveJob);
  const setJobStatus = useStore((s) => s.setJobStatus);
  const setJobFeatured = useStore((s) => s.setJobFeatured);
  const deleteJob = useStore((s) => s.deleteJob);
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [editor, setEditor] = useState<{ original?: Job; state: JobFormState } | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [target, setTarget] = useState<Job | null>(null);

  const rows = useMemo(() => jobs.filter((j) => !status || j.status === status), [jobs, status]);
  const companyOf = (j: Job) => companies.find((c) => c.id === j.companyId);
  const pending = jobs.filter((j) => j.status === 'pending').length;

  const openEditor = (original?: Job) => {
    setShowErrors(false);
    setEditor({ original, state: original ? fromJob(original, companyOf(original), locale, true) : blankJob(null) });
  };

  const submit = () => {
    if (!editor) return;
    setShowErrors(true);
    if (validateJob(editor.state)) return;
    const company = companies.find((c) => c.id === editor.state.companyId);
    saveJob(toDraft(editor.state, editor.original, company, locale, true), true);
    setEditor(null);
    toast(d.common.saved);
  };

  const columns: Column<Job>[] = [
    {
      id: 'title',
      header: d.employer.jobs.title,
      sort: (j) => tx(j.title, locale),
      cell: (j) => (
        <div className="min-w-52">
          <p className="flex flex-wrap items-center gap-1.5 font-semibold">
            {tx(j.title, locale)}
            {j.featured && (
              <Badge tone="accent">
                <Star className="size-3" aria-hidden /> {d.common.featured}
              </Badge>
            )}
          </p>
          <p className="text-sm text-muted">{companyOf(j)?.name}</p>
        </div>
      ),
    },
    { id: 'field', header: d.common.category, sort: (j) => j.categoryId, cell: (j) => tx(categories.find((c) => c.id === j.categoryId)?.short, locale) },
    { id: 'district', header: d.common.district, sort: (j) => districtName(j.districtId, locale), cell: (j) => districtName(j.districtId, locale) },
    { id: 'status', header: d.common.status, sort: (j) => j.status, cell: (j) => <Badge tone={statusTone[j.status]}>{d.enums.jobStatus[j.status]}</Badge> },
    {
      id: 'applicants',
      header: d.employer.jobs.applicants,
      align: 'right',
      sort: (j) => applications.filter((a) => a.jobId === j.id).length,
      cell: (j) => <span className="tnum">{applications.filter((a) => a.jobId === j.id).length}</span>,
    },
    { id: 'posted', header: d.employer.jobs.posted, sort: (j) => j.postedAt, cell: (j) => <DateText iso={j.postedAt} year={false} className="tnum whitespace-nowrap" /> },
    {
      id: 'actions',
      header: d.common.actions,
      align: 'right',
      cell: (j) => (
        <div className="flex justify-end">
          {j.status === 'pending' && (
            <>
              <IconButton
                label={d.admin.approve}
                tone="success"
                onClick={() => {
                  setJobStatus(j.id, 'active');
                  toast(d.admin.approved);
                }}
              >
                <Check className="size-4" />
              </IconButton>
              <IconButton
                label={d.admin.reject}
                tone="danger"
                onClick={() => {
                  setJobStatus(j.id, 'rejected');
                  toast(d.admin.rejected);
                }}
              >
                <X className="size-4" />
              </IconButton>
            </>
          )}
          {j.status === 'active' && (
            <IconButton label={d.employer.jobs.pause} onClick={() => setJobStatus(j.id, 'paused')}>
              <Pause className="size-4" />
            </IconButton>
          )}
          {(j.status === 'paused' || j.status === 'closed' || j.status === 'rejected') && (
            <IconButton label={d.employer.jobs.resume} tone="success" onClick={() => setJobStatus(j.id, 'active')}>
              <Play className="size-4" />
            </IconButton>
          )}
          <IconButton label={j.featured ? d.admin.unfeature : d.admin.feature} onClick={() => setJobFeatured(j.id, !j.featured, true)}>
            <Star className={j.featured ? 'size-4 fill-accent text-accent' : 'size-4'} />
          </IconButton>
          <Link href={`/jobs/${j.slug}`} aria-label={d.common.view} title={d.common.view} className="inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-brand-strong">
            <Eye className="size-4" />
          </Link>
          <IconButton label={d.common.edit} onClick={() => openEditor(j)}>
            <Pencil className="size-4" />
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
        title={d.admin.nav.jobs}
        sub={t.sub}
        actions={
          <>
            {pending > 0 && (
              <Button variant="soft" onClick={() => setStatus('pending')}>
                {d.admin.stats.pending}
                <span className="tnum rounded-full bg-accent px-1.5 text-xs leading-5 text-accent-ink">{pending}</span>
              </Button>
            )}
            <Button onClick={() => openEditor()}>
              <Plus className="size-4" /> {t.add}
            </Button>
          </>
        }
      />
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(j) => j.id}
        searchText={(j) => `${j.title.en} ${j.title.si} ${j.title.ta} ${companyOf(j)?.name ?? ''}`}
        initialSort={{ id: 'posted', dir: 'desc' }}
        pageSize={10}
        toolbar={
          <Select aria-label={d.common.status} value={status} onChange={(e) => setStatus(e.target.value as JobStatus | '')} className="h-10 w-44 text-sm">
            <option value="">{t.allStatuses}</option>
            {(['active', 'pending', 'paused', 'closed', 'rejected'] as const).map((s) => (
              <option key={s} value={s}>
                {d.enums.jobStatus[s]}
              </option>
            ))}
          </Select>
        }
      />

      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.original ? t.edit : t.add}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditor(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={submit}>{editor?.original ? d.common.save : d.common.create}</Button>
          </>
        }
      >
        {editor && <JobFields value={editor.state} onChange={(state) => setEditor({ ...editor, state })} showErrors={showErrors} asAdmin />}
      </Modal>

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target ? tx(target.title, locale) : '' })}
        body={d.employer.jobs.deleteBody}
        onConfirm={() => {
          if (target) deleteJob(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
