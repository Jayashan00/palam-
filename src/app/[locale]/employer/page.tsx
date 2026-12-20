'use client';

import { Briefcase, CircleAlert, Eye, Plus, Ticket, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Avatar, TimeAgo } from '@/components/brand';
import { BarList, ChartCard, TrendChart } from '@/components/charts';
import { DashHeader, StatTile } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { Badge, buttonClass, EmptyState, Panel, statusTone } from '@/components/ui';
import type { AppStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { compact, dateText } from '@/lib/format';
import { useMe, useMyCompany, useStore } from '@/lib/store';

const DAY = 86_400_000;
const STAGES: AppStatus[] = ['applied', 'shortlisted', 'interview', 'offered', 'rejected'];

export default function EmployerOverview() {
  const { d, locale } = useI18n();
  const t = d.employer;
  const me = useMe()!;
  const company = useMyCompany();
  const jobs = useStore((s) => s.jobs);
  const applications = useStore((s) => s.applications);
  const users = useStore((s) => s.users);
  const plans = useStore((s) => s.plans);

  const myJobs = useMemo(() => jobs.filter((j) => j.companyId === company?.id), [jobs, company?.id]);
  const myApps = useMemo(() => {
    const ids = new Set(myJobs.map((j) => j.id));
    return applications.filter((a) => ids.has(a.jobId)).sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  }, [applications, myJobs]);

  const trend = useMemo(() => {
    const today = Math.floor(Date.now() / DAY);
    const days = Array.from({ length: 14 }, (_, i) => today - 13 + i);
    return {
      labels: days.map((day) => dateText(new Date(day * DAY).toISOString(), locale, false)),
      values: days.map((day) => myApps.filter((a) => Math.floor(new Date(a.appliedAt).getTime() / DAY) === day).length),
    };
  }, [myApps, locale]);

  const weekNew = myApps.filter((a) => Date.now() - new Date(a.appliedAt).getTime() < 7 * DAY).length;
  const plan = plans.find((p) => p.id === company?.planId);
  const series = [{ name: t.stats.applicants, values: trend.values, slot: 1 as const }];

  return (
    <>
      <DashHeader
        title={fmt(d.dash.hello, { name: me.name.split(' ')[0] })}
        sub={[company?.name, plan && tx(plan.name, locale)].filter(Boolean).join(', ')}
        actions={
          <Link href="/employer/jobs/new" className={buttonClass()}>
            <Plus className="size-4" /> {t.nav.post}
          </Link>
        }
      />

      {company?.status === 'pending' && (
        <p className="mb-6 flex items-start gap-3 rounded-2xl bg-accent-soft px-5 py-4 text-[15px] font-medium">
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-[var(--warn)]" aria-hidden /> {t.pendingBanner}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t.stats.live} value={myJobs.filter((j) => j.status === 'active').length} icon={Briefcase} href="/employer/jobs" />
        <StatTile label={t.stats.applicants} value={myApps.length} hint={fmt(t.newThisWeek, { n: weekNew })} icon={Users} href="/employer/applicants" />
        <StatTile label={t.stats.views} value={compact(myJobs.reduce((sum, j) => sum + j.views, 0))} icon={Eye} />
        <StatTile label={t.stats.credits} value={company?.credits ?? 0} icon={Ticket} href="/employer/billing" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ChartCard title={t.applicantsTrend} note={d.dash.last14Days} labels={trend.labels} series={series}>
          <TrendChart labels={trend.labels} series={series} />
        </ChartCard>
        <Panel title={t.pipeline}>
          <BarList items={STAGES.map((s) => ({ label: d.enums.appStatus[s], value: myApps.filter((a) => a.status === s).length }))} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title={t.byJob}>
          {myJobs.length ? (
            <BarList
              items={myJobs
                .map((j) => ({ label: tx(j.title, locale), value: myApps.filter((a) => a.jobId === j.id).length }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 6)}
            />
          ) : (
            <EmptyState title={t.jobs.empty} body={t.jobs.emptyBody} />
          )}
        </Panel>

        <Panel
          title={t.recentApplicants}
          bodyClassName="p-0"
          action={
            <Link href="/employer/applicants" className="text-sm font-semibold text-brand hover:underline">
              {d.common.viewAll}
            </Link>
          }
        >
          {myApps.length === 0 ? (
            <EmptyState title={t.noApplicants} body={t.noApplicantsBody} />
          ) : (
            <ul className="divide-y divide-line">
              {myApps.slice(0, 5).map((a) => {
                const user = users.find((u) => u.id === a.userId);
                const job = myJobs.find((j) => j.id === a.jobId);
                if (!user || !job) return null;
                return (
                  <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={user.name} photo={user.avatar} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-sm text-muted">
                        {tx(job.title, locale)}, <TimeAgo iso={a.appliedAt} />
                      </p>
                    </div>
                    <Badge tone={statusTone[a.status]}>{d.enums.appStatus[a.status]}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
