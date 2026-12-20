'use client';

import { useMemo } from 'react';
import { DashHeader } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { JobRow } from '@/components/site/job-row';
import { buttonClass, EmptyState } from '@/components/ui';
import { useMe, useStore } from '@/lib/store';

export default function SeekerSaved() {
  const { d } = useI18n();
  const me = useMe()!;
  const saved = useStore((s) => s.saved);
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);

  const list = useMemo(() => {
    const ids = saved.filter((x) => x.userId === me.id).map((x) => x.jobId);
    return ids.map((id) => jobs.find((j) => j.id === id)).filter((j) => !!j);
  }, [saved, jobs, me.id]);

  return (
    <>
      <DashHeader title={d.seeker.nav.saved} />
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {list.length === 0 ? (
          <EmptyState
            title={d.seeker.noSaved}
            body={d.seeker.noSavedBody}
            action={
              <Link href="/jobs" className={buttonClass()}>
                {d.seeker.findJobs}
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-line">
            {list.map((job) => (
              <JobRow key={job.id} job={job} company={companies.find((c) => c.id === job.companyId)} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
