'use client';

import { CalendarCheck, Check, Eye, FileText, Hourglass } from 'lucide-react';
import { useMemo } from 'react';
import { CompanyMark, TimeAgo } from '@/components/brand';
import { DashHeader, StatTile } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { JobRow } from '@/components/site/job-row';
import { Badge, buttonClass, EmptyState, Panel, statusTone } from '@/components/ui';
import { fmt, tx } from '@/i18n/config';
import { profileTodo } from '@/lib/profile';
import { useMe, usePublicJobs, useStore } from '@/lib/store';

export default function SeekerOverview() {
  const { d, locale } = useI18n();
  const me = useMe()!;
  const applications = useStore((s) => s.applications);
  const companies = useStore((s) => s.companies);
  const allJobs = useStore((s) => s.jobs);
  const jobs = usePublicJobs();

  const mine = useMemo(
    () => applications.filter((a) => a.userId === me.id).sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)),
    [applications, me.id],
  );
  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const recommended = useMemo(() => {
    const applied = new Set(mine.map((a) => a.jobId));
    const skills = (me.skills ?? []).map((s) => s.toLowerCase());
    return jobs
      .filter((j) => !applied.has(j.id))
      .map((j) => ({
        job: j,
        score:
          j.skills.filter((s) => skills.includes(s.toLowerCase())).length * 3 +
          (j.districtId === me.districtId ? 2 : 0) +
          (j.mode === 'remote' ? 1 : 0) +
          (j.featured ? 0.5 : 0),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.job);
  }, [jobs, mine, me.skills, me.districtId]);

  const todo = profileTodo(me, d);
  const strength = Math.round((todo.filter((t) => t.done).length / todo.length) * 100);

  return (
    <>
      <DashHeader
        title={fmt(d.dash.hello, { name: me.name.split(' ')[0] })}
        sub={me.headline}
        actions={
          <Link href="/jobs" className={buttonClass()}>
            {d.seeker.findJobs}
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={d.seeker.stats.applied} value={mine.length} icon={FileText} href="/seeker/applications" />
        <StatTile label={d.seeker.stats.active} value={mine.filter((a) => a.status === 'shortlisted' || a.status === 'interview').length} icon={Hourglass} />
        <StatTile label={d.seeker.stats.interviews} value={mine.filter((a) => a.status === 'interview').length} icon={CalendarCheck} />
        <StatTile label={d.seeker.stats.views} value={me.profileViews ?? 0} icon={Eye} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-6">
          <Panel
            title={d.seeker.recent}
            bodyClassName="p-0"
            action={
              <Link href="/seeker/applications" className="text-sm font-semibold text-brand hover:underline">
                {d.common.viewAll}
              </Link>
            }
          >
            {mine.length === 0 ? (
              <EmptyState title={d.seeker.noApps} body={d.seeker.noAppsBody} />
            ) : (
              <ul className="divide-y divide-line">
                {mine.slice(0, 5).map((a) => {
                  const job = allJobs.find((j) => j.id === a.jobId);
                  const company = companyById.get(job?.companyId ?? '');
                  if (!job) return null;
                  return (
                    <li key={a.id} className="flex items-center gap-4 px-5 py-3.5">
                      <CompanyMark company={company} size={40} />
                      <div className="min-w-0 flex-1">
                        <Link href={`/jobs/${job.slug}`} className="block truncate font-semibold hover:text-brand">
                          {tx(job.title, locale)}
                        </Link>
                        <p className="truncate text-sm text-muted">
                          {company?.name}, <TimeAgo iso={a.appliedAt} />
                        </p>
                      </div>
                      <Badge tone={statusTone[a.status]}>{d.enums.appStatus[a.status]}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title={d.seeker.recommended} bodyClassName="p-0">
            <p className="px-5 pt-4 text-[15px] text-muted">{d.seeker.recommendedSub}</p>
            <div className="mt-2 divide-y divide-line">
              {recommended.map((job) => (
                <JobRow key={job.id} job={job} company={companyById.get(job.companyId)} compact />
              ))}
            </div>
          </Panel>
        </div>

        <Panel title={d.seeker.strength} className="self-start">
          <div className="flex items-end justify-between gap-3">
            <p className="wordmark tnum text-4xl">{strength}%</p>
            <Link href="/seeker/profile" className="text-sm font-semibold text-brand hover:underline">
              {d.seeker.nav.profile}
            </Link>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-[var(--grid)]" role="progressbar" aria-valuenow={strength} aria-valuemin={0} aria-valuemax={100} aria-label={d.seeker.strength}>
            <div className="h-2.5 rounded-full bg-brand transition-[width] duration-700" style={{ width: `${strength}%` }} />
          </div>
          <p className="mt-3 text-[15px] text-muted">{strength === 100 ? d.seeker.strengthDone : d.seeker.strengthBody}</p>
          <ul className="mt-4 space-y-2.5">
            {todo.map((item) => (
              <li key={item.label} className="flex items-center gap-2.5 text-[15px]">
                <span
                  aria-hidden
                  className={
                    item.done
                      ? 'grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[var(--on-brand)]'
                      : 'size-5 shrink-0 rounded-full border-2 border-line-strong'
                  }
                >
                  {item.done && <Check className="size-3" strokeWidth={3.5} />}
                </span>
                <span className={item.done ? 'text-muted line-through decoration-line-strong' : 'font-medium'}>{item.label}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
