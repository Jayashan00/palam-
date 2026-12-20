'use client';

import { Banknote, CircleAlert, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { districtName } from '@/data/describe';
import { fmt } from '@/i18n/config';
import { salaryRange } from '@/lib/format';
import { useMyCompany, useStore } from '@/lib/store';
import { CompanyMark } from '../brand';
import { Link, useI18n } from '../i18n';
import { toast } from '../overlay';
import { Badge, Button, buttonClass, EmptyState, Panel } from '../ui';
import { blankJob, fromJob, JobFields, toDraft, validateJob, type JobFormState } from './job-form';
import { DashHeader } from './shell';

/** The employer's "Post a job" and "Edit job" screen: form on the left, live preview on the right. */
export function JobEditor({ jobId }: { jobId?: string }) {
  const { d, locale, href } = useI18n();
  const f = d.employer.form;
  const router = useRouter();
  const company = useMyCompany();
  const jobs = useStore((s) => s.jobs);
  const saveJob = useStore((s) => s.saveJob);
  const original = jobId ? jobs.find((j) => j.id === jobId && j.companyId === company?.id) : undefined;

  const [state, setState] = useState<JobFormState>(() =>
    original ? fromJob(original, company ?? undefined, locale) : blankJob(company),
  );
  const [showErrors, setShowErrors] = useState(false);

  if (jobId && !original) {
    return (
      <div className="rounded-2xl border border-line bg-surface">
        <EmptyState
          title={d.job.notFound}
          action={
            <Link href="/employer/jobs" className={buttonClass({ variant: 'brand' })}>
              {d.employer.nav.jobs}
            </Link>
          }
        />
      </div>
    );
  }

  const credits = company?.credits ?? 0;
  const needsCredit = !original;
  const blocked = needsCredit && credits < 1;

  const submit = () => {
    setShowErrors(true);
    if (validateJob(state)) return;
    const result = saveJob(toDraft(state, original, company ?? undefined, locale));
    if (!result.ok) return toast(f.noCredits, 'error');
    toast(original ? f.updated : result.status === 'pending' ? f.sentForReview : f.published);
    router.push(href('/employer/jobs'));
  };

  return (
    <>
      <DashHeader title={original ? f.editTitle : f.newTitle} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <Panel>
          <JobFields value={state} onChange={setState} showErrors={showErrors} />
        </Panel>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Panel title={f.steps[2]}>
            <p className="text-sm font-medium text-muted">{f.preview}</p>
            <div className="mt-2 rounded-xl border border-line bg-surface-2 p-4">
              <div className="flex gap-3">
                <CompanyMark company={company ?? undefined} size={44} />
                <div className="min-w-0">
                  <p className={state.title ? 'leading-snug font-semibold break-words' : 'leading-snug font-medium text-muted'}>{state.title || f.title}</p>
                  <p className="text-sm text-muted">{company?.name}</p>
                </div>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden />
                  {districtName(state.districtId, locale)}
                </span>
                <span className="tnum inline-flex items-center gap-1">
                  <Banknote className="size-3.5" aria-hidden />
                  {state.showSalary ? salaryRange(state.salaryMin, state.salaryMax, locale) : d.jobs.negotiable}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge>{d.enums.jobType[state.type]}</Badge>
                <Badge>{d.enums.mode[state.mode]}</Badge>
                <Badge>{d.enums.level[state.level]}</Badge>
                {state.urgent && <Badge tone="danger">{d.common.urgent}</Badge>}
              </div>
            </div>

            {needsCredit &&
              (blocked ? (
                <div className="mt-4 rounded-xl bg-accent-soft p-4">
                  <p className="flex items-center gap-2 font-semibold">
                    <CircleAlert className="size-4 shrink-0 text-[var(--warn)]" aria-hidden /> {f.noCredits}
                  </p>
                  <p className="mt-1 text-[15px] text-muted">{f.noCreditsBody}</p>
                  <Link href="/employer/billing" className={buttonClass({ full: true }, 'mt-3')}>
                    {f.seePlans}
                  </Link>
                </div>
              ) : (
                <p className="tnum mt-4 text-[15px] text-muted">{fmt(f.creditNote, { n: credits })}</p>
              ))}

            <div className="mt-4 grid gap-2">
              <Button onClick={submit} disabled={blocked} full>
                {original ? f.update : f.publish}
              </Button>
              <Link href="/employer/jobs" className={buttonClass({ variant: 'ghost', full: true })}>
                {d.common.cancel}
              </Link>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}
