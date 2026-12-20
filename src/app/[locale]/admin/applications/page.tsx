'use client';

import { Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar, DateText } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { IconButton, Select } from '@/components/ui';
import type { Application, AppStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { useStore } from '@/lib/store';

const STAGES: AppStatus[] = ['applied', 'shortlisted', 'interview', 'offered', 'rejected'];

export default function AdminApplications() {
  const { d, locale } = useI18n();
  const t = d.admin.applications;
  const applications = useStore((s) => s.applications);
  const users = useStore((s) => s.users);
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  const setAppStatus = useStore((s) => s.setAppStatus);
  const withdraw = useStore((s) => s.withdraw);
  const [status, setStatus] = useState<AppStatus | ''>('');
  const [target, setTarget] = useState<Application | null>(null);

  const rows = useMemo(() => applications.filter((a) => !status || a.status === status), [applications, status]);
  const userOf = (a: Application) => users.find((u) => u.id === a.userId);
  const jobOf = (a: Application) => jobs.find((j) => j.id === a.jobId);
  const companyOf = (a: Application) => companies.find((c) => c.id === jobOf(a)?.companyId);

  const columns: Column<Application>[] = [
    {
      id: 'applicant',
      header: t.applicant,
      sort: (a) => userOf(a)?.name ?? '',
      cell: (a) => {
        const user = userOf(a);
        return (
          <div className="flex min-w-48 items-center gap-3">
            <Avatar name={user?.name ?? '?'} photo={user?.avatar} size={36} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.name}</p>
              <p className="truncate text-sm text-muted">{user?.email}</p>
            </div>
          </div>
        );
      },
    },
    { id: 'job', header: t.job, sort: (a) => tx(jobOf(a)?.title, locale), cell: (a) => <span className="font-medium">{tx(jobOf(a)?.title, locale)}</span> },
    { id: 'company', header: d.common.company, sort: (a) => companyOf(a)?.name ?? '', cell: (a) => companyOf(a)?.name },
    { id: 'date', header: d.common.date, sort: (a) => a.appliedAt, cell: (a) => <DateText iso={a.appliedAt} className="tnum whitespace-nowrap" /> },
    {
      id: 'status',
      header: d.common.status,
      sort: (a) => STAGES.indexOf(a.status),
      cell: (a) => (
        <Select aria-label={d.common.status} value={a.status} onChange={(e) => setAppStatus(a.id, e.target.value as AppStatus)} className="h-9 w-40 text-sm">
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {d.enums.appStatus[s]}
            </option>
          ))}
        </Select>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      cell: (a) => (
        <IconButton label={d.common.delete} tone="danger" onClick={() => setTarget(a)}>
          <Trash2 className="size-4" />
        </IconButton>
      ),
    },
  ];

  return (
    <>
      <DashHeader title={d.admin.nav.applications} sub={t.sub} />
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(a) => a.id}
        searchText={(a) => `${userOf(a)?.name} ${jobOf(a)?.title.en} ${companyOf(a)?.name}`}
        initialSort={{ id: 'date', dir: 'desc' }}
        pageSize={10}
        toolbar={
          <Select aria-label={d.common.status} value={status} onChange={(e) => setStatus(e.target.value as AppStatus | '')} className="h-10 w-44 text-sm">
            <option value="">{d.admin.jobs.allStatuses}</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {d.enums.appStatus[s]}
              </option>
            ))}
          </Select>
        }
      />
      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target ? `${userOf(target)?.name ?? ''}, ${tx(jobOf(target)?.title, locale)}` : '' })}
        onConfirm={() => {
          if (target) withdraw(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
