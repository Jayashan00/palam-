'use client';

import { Check, MapPin, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CompanyMark, DateText } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { Badge, Button, buttonClass, EmptyState, Segmented, statusTone } from '@/components/ui';
import { districtName } from '@/data/describe';
import type { AppStatus } from '@/data/types';
import { tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { useMe, useStore } from '@/lib/store';

const STEPS: AppStatus[] = ['applied', 'shortlisted', 'interview', 'offered'];

function Progress({ status }: { status: AppStatus }) {
  const { d } = useI18n();
  const rejected = status === 'rejected';
  const index = rejected ? 0 : STEPS.indexOf(status);
  return (
    <ol className="flex items-start" aria-label={d.seeker.progress}>
      {STEPS.map((step, i) => {
        const done = !rejected && i <= index;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span aria-hidden className={cn('absolute top-3 right-1/2 h-0.5 w-full', done ? 'bg-brand' : 'bg-line-strong')} />
            )}
            <span
              className={cn(
                'relative grid size-6 place-items-center rounded-full border-2',
                done ? 'border-brand bg-brand text-[var(--on-brand)]' : 'border-line-strong bg-surface',
              )}
            >
              {done && <Check className="size-3.5" strokeWidth={3.5} aria-hidden />}
            </span>
            <span className={cn('mt-1.5 text-[13px] leading-tight', done ? 'font-semibold' : 'text-muted')}>{d.enums.appStatus[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function SeekerApplications() {
  const { d, locale } = useI18n();
  const me = useMe()!;
  const applications = useStore((s) => s.applications);
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  const withdraw = useStore((s) => s.withdraw);
  const [view, setView] = useState<'all' | 'open' | 'closed'>('all');
  const [target, setTarget] = useState<string | null>(null);

  const mine = useMemo(
    () =>
      applications
        .filter((a) => a.userId === me.id)
        .filter((a) => view === 'all' || (view === 'closed') === (a.status === 'rejected' || a.status === 'offered'))
        .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)),
    [applications, me.id, view],
  );

  return (
    <>
      <DashHeader
        title={d.seeker.nav.applications}
        actions={
          <Segmented
            label={d.common.status}
            value={view}
            onChange={setView}
            options={[
              { value: 'all', label: d.common.all },
              { value: 'open', label: d.seeker.stats.active },
              { value: 'closed', label: d.enums.jobStatus.closed },
            ]}
          />
        }
      />

      {mine.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface">
          <EmptyState
            title={d.seeker.noApps}
            body={d.seeker.noAppsBody}
            action={
              <Link href="/jobs" className={buttonClass()}>
                {d.seeker.findJobs}
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {mine.map((a) => {
            const job = jobs.find((j) => j.id === a.jobId);
            if (!job) return null;
            const company = companies.find((c) => c.id === job.companyId);
            return (
              <li key={a.id} className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <CompanyMark company={company} size={48} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/jobs/${job.slug}`} className="text-lg leading-snug font-semibold hover:text-brand">
                      {tx(job.title, locale)}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[15px] text-muted">
                      {company?.name}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden />
                        {districtName(job.districtId, locale)}
                      </span>
                      <span>
                        {d.enums.appStatus.applied} <DateText iso={a.appliedAt} />
                      </span>
                    </p>
                  </div>
                  <Badge tone={statusTone[a.status]}>
                    {a.status === 'rejected' && <X className="size-3" aria-hidden />}
                    {d.enums.appStatus[a.status]}
                  </Badge>
                </div>
                <div className="mt-5 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="max-w-xl">
                    <Progress status={a.status} />
                  </div>
                  <Button variant="danger" size="sm" onClick={() => setTarget(a.id)}>
                    {d.seeker.withdraw}
                  </Button>
                </div>
                {a.coverNote && (
                  <p className="mt-4 border-t border-line pt-3 text-[15px] text-muted">
                    <span className="font-medium text-ink">{d.seeker.yourNote}: </span>
                    {a.coverNote}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={d.seeker.withdrawTitle}
        body={d.seeker.withdrawBody}
        confirmLabel={d.seeker.withdraw}
        onConfirm={() => {
          if (target) withdraw(target);
          toast(d.seeker.withdrawn);
        }}
      />
    </>
  );
}
