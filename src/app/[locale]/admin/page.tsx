'use client';

import { Banknote, Briefcase, Building2, Check, ClipboardList, Hourglass, Users, X } from 'lucide-react';
import { useMemo } from 'react';
import { CompanyMark, TimeAgo } from '@/components/brand';
import { BarList, ChartCard, ColumnChart, TrendChart } from '@/components/charts';
import { ActivityList, lastMonths } from '@/components/dashboard/admin-bits';
import { DashHeader, StatTile } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { toast } from '@/components/overlay';
import { Badge, EmptyState, IconButton, Panel } from '@/components/ui';
import { fmt, tx } from '@/i18n/config';
import { money, moneyShort, monthText, num } from '@/lib/format';
import { useMe, useStore } from '@/lib/store';

const DAY = 86_400_000;

export default function AdminOverview() {
  const { d, locale } = useI18n();
  const t = d.admin;
  const me = useMe()!;
  const users = useStore((s) => s.users);
  const companies = useStore((s) => s.companies);
  const jobs = useStore((s) => s.jobs);
  const applications = useStore((s) => s.applications);
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);
  const activity = useStore((s) => s.activity);
  const setJobStatus = useStore((s) => s.setJobStatus);
  const verifyCompany = useStore((s) => s.verifyCompany);
  const setCompanyStatus = useStore((s) => s.setCompanyStatus);

  const paid = useMemo(() => transactions.filter((x) => x.status === 'paid'), [transactions]);
  const months = useMemo(() => lastMonths(6), []);
  const monthLabels = months.map((m) => monthText(m.iso, locale));
  const revenue = months.map((m) => paid.filter((x) => x.createdAt.startsWith(m.key)).reduce((sum, x) => sum + x.amount, 0));
  const signups = (role: 'seeker' | 'employer') =>
    months.map((m) => users.filter((u) => u.role === role && u.createdAt.startsWith(m.key)).length);
  const signupSeries = [
    { name: t.seekersSeries, values: signups('seeker'), slot: 1 as const },
    { name: t.employersSeries, values: signups('employer'), slot: 2 as const },
  ];

  const last30 = paid.filter((x) => Date.now() - new Date(x.createdAt).getTime() < 30 * DAY).reduce((sum, x) => sum + x.amount, 0);
  const live = jobs.filter((j) => j.status === 'active');
  const pendingJobs = jobs.filter((j) => j.status === 'pending');
  const pendingCompanies = companies.filter((c) => c.status === 'pending');
  const byField = categories
    .map((c) => ({ label: tx(c.name, locale), value: live.filter((j) => j.categoryId === c.id).length }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  return (
    <>
      <DashHeader title={fmt(d.dash.hello, { name: me.name.split(' ')[0] })} sub={d.roles.admin} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile label={t.stats.revenue} value={moneyShort(last30, locale)} icon={Banknote} href="/admin/payments" />
        <StatTile label={t.stats.users} value={num(users.length)} icon={Users} href="/admin/users" />
        <StatTile label={t.stats.companies} value={num(companies.length)} icon={Building2} href="/admin/companies" />
        <StatTile label={t.stats.jobs} value={num(live.length)} icon={Briefcase} href="/admin/jobs" />
        <StatTile label={t.stats.applications} value={num(applications.length)} icon={ClipboardList} href="/admin/applications" />
        <StatTile label={t.stats.pending} value={num(pendingJobs.length + pendingCompanies.length)} icon={Hourglass} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <ChartCard
          title={t.revenueChart}
          note={d.dash.last6Months}
          labels={monthLabels}
          series={[{ name: t.revenueChart, values: revenue }]}
          format={(n) => money(n, locale)}
        >
          <ColumnChart labels={monthLabels} values={revenue} name={t.revenueChart} format={(n) => money(n, locale)} />
        </ChartCard>
        <ChartCard title={t.signupsChart} note={d.dash.last6Months} labels={monthLabels} series={signupSeries}>
          <TrendChart labels={monthLabels} series={signupSeries} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title={t.reviewQueue} bodyClassName="p-0" className="xl:col-span-1">
          {pendingJobs.length + pendingCompanies.length === 0 ? (
            <EmptyState title={t.reviewEmpty} />
          ) : (
            <ul className="divide-y divide-line">
              {pendingCompanies.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-5 py-3">
                  <CompanyMark company={c} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="text-sm text-muted">
                      <Badge tone="warn">{d.enums.companyStatus.pending}</Badge>
                    </p>
                  </div>
                  <IconButton
                    label={t.approve}
                    tone="success"
                    onClick={() => {
                      verifyCompany(c.id, true);
                      toast(t.approved);
                    }}
                  >
                    <Check className="size-4" />
                  </IconButton>
                  <IconButton
                    label={t.reject}
                    tone="danger"
                    onClick={() => {
                      setCompanyStatus(c.id, 'suspended');
                      toast(t.rejected);
                    }}
                  >
                    <X className="size-4" />
                  </IconButton>
                </li>
              ))}
              {pendingJobs.map((j) => {
                const company = companies.find((c) => c.id === j.companyId);
                return (
                  <li key={j.id} className="flex items-center gap-3 px-5 py-3">
                    <CompanyMark company={company} size={38} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/jobs/${j.slug}`} className="block truncate font-semibold hover:text-brand">
                        {tx(j.title, locale)}
                      </Link>
                      <p className="truncate text-sm text-muted">
                        {company?.name}, <TimeAgo iso={j.postedAt} />
                      </p>
                    </div>
                    <IconButton
                      label={t.approve}
                      tone="success"
                      onClick={() => {
                        setJobStatus(j.id, 'active');
                        toast(t.approved);
                      }}
                    >
                      <Check className="size-4" />
                    </IconButton>
                    <IconButton
                      label={t.reject}
                      tone="danger"
                      onClick={() => {
                        setJobStatus(j.id, 'rejected');
                        toast(t.rejected);
                      }}
                    >
                      <X className="size-4" />
                    </IconButton>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title={t.jobsByField}>
          <BarList items={byField} />
        </Panel>

        <Panel
          title={t.latestActivity}
          bodyClassName="p-0"
          action={
            <Link href="/admin/activity" className="text-sm font-semibold text-brand hover:underline">
              {d.common.viewAll}
            </Link>
          }
        >
          <ActivityList items={activity.slice(0, 6)} />
        </Panel>
      </div>
    </>
  );
}
