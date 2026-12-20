'use client';

import {
  Activity,
  Bell,
  BellRing,
  Bookmark,
  Briefcase,
  Building2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Plus,
  Receipt,
  Settings,
  Tags,
  Ticket,
  UserRound,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Notice, Role } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { useMe, useStore } from '@/lib/store';
import { Avatar, Logo, TimeAgo } from '../brand';
import { Link, useI18n } from '../i18n';
import { Menu, Modal } from '../overlay';
import { LocaleSwitcher, ThemeToggle } from '../site/chrome';
import { Button, buttonClass } from '../ui';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

const tones: Record<Role, { aside: string; item: string; active: string; chip: string; rule: string; muted: string }> = {
  seeker: {
    aside: 'bg-surface text-ink border-r border-line',
    item: 'text-muted hover:bg-brand-soft hover:text-brand-strong',
    active: 'bg-brand-soft text-brand-strong',
    chip: 'bg-brand-soft text-brand-strong',
    rule: 'border-line',
    muted: 'text-muted',
  },
  employer: {
    aside: 'bg-deep text-on-deep',
    item: 'text-on-deep-muted hover:bg-white/10 hover:text-on-deep',
    active: 'bg-white/[0.14] text-on-deep',
    chip: 'bg-accent text-accent-ink',
    rule: 'border-white/10',
    muted: 'text-on-deep-muted',
  },
  admin: {
    aside: 'bg-[#0d0a2b] text-on-deep',
    item: 'text-on-deep-muted hover:bg-white/10 hover:text-on-deep',
    active: 'bg-accent text-accent-ink',
    chip: 'bg-white/10 text-accent',
    rule: 'border-white/10',
    muted: 'text-on-deep-muted',
  },
};

function useNav(role: Role): NavItem[] {
  const { d } = useI18n();
  const me = useMe();
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  const applications = useStore((s) => s.applications);

  return useMemo(() => {
    if (role === 'seeker') {
      const n = d.seeker.nav;
      return [
        { href: '/seeker', label: n.overview, icon: LayoutDashboard },
        { href: '/seeker/applications', label: n.applications, icon: FileText },
        { href: '/seeker/saved', label: n.saved, icon: Bookmark },
        { href: '/seeker/profile', label: n.profile, icon: UserRound },
        { href: '/seeker/alerts', label: n.alerts, icon: BellRing },
        { href: '/seeker/settings', label: n.settings, icon: Settings },
      ];
    }
    if (role === 'employer') {
      const n = d.employer.nav;
      const mine = new Set(jobs.filter((j) => j.companyId === me?.companyId).map((j) => j.id));
      const fresh = applications.filter((a) => mine.has(a.jobId) && a.status === 'applied').length;
      return [
        { href: '/employer', label: n.overview, icon: LayoutDashboard },
        { href: '/employer/jobs', label: n.jobs, icon: Briefcase },
        { href: '/employer/jobs/new', label: n.post, icon: Plus },
        { href: '/employer/applicants', label: n.applicants, icon: Users, badge: fresh },
        { href: '/employer/company', label: n.company, icon: Building2 },
        { href: '/employer/billing', label: n.billing, icon: CreditCard },
        { href: '/employer/team', label: n.team, icon: UsersRound },
      ];
    }
    const n = d.admin.nav;
    return [
      { href: '/admin', label: n.overview, icon: LayoutDashboard },
      { href: '/admin/users', label: n.users, icon: Users },
      { href: '/admin/companies', label: n.companies, icon: Building2, badge: companies.filter((c) => c.status === 'pending').length },
      { href: '/admin/jobs', label: n.jobs, icon: Briefcase, badge: jobs.filter((j) => j.status === 'pending').length },
      { href: '/admin/applications', label: n.applications, icon: ClipboardList },
      { href: '/admin/payments', label: n.payments, icon: Receipt },
      { href: '/admin/plans', label: n.plans, icon: Ticket },
      { href: '/admin/categories', label: n.categories, icon: Tags },
      { href: '/admin/activity', label: n.activity, icon: Activity },
      { href: '/admin/settings', label: n.settings, icon: Settings },
    ];
  }, [role, d, jobs, companies, applications, me?.companyId]);
}

function Sidebar({ role, items }: { role: Role; items: NavItem[] }) {
  const { d, href } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const me = useMe();
  const logout = useStore((s) => s.logout);
  const tone = tones[role];
  const root = `/${role}`;
  const isActive = (path: string) => {
    const full = href(path);
    if (path === root) return pathname === full;
    // "My jobs" should not light up while "Post a job" is open
    if (path === '/employer/jobs') return pathname === full || (pathname.startsWith(`${full}/`) && !pathname.endsWith('/new'));
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  return (
    <div className={cn('flex h-full flex-col', tone.aside)}>
      <div className="flex h-16 items-center justify-between gap-2 px-5">
        <Link href="/" aria-label="Paalam">
          <Logo />
        </Link>
      </div>
      <p className="px-5 pb-3">
        <span className={cn('inline-flex rounded-md px-2 py-0.5 text-[13px] font-semibold', tone.chip)}>{d.roles[role]}</span>
      </p>
      <nav aria-label={d.roles[role]} className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors',
                active ? cn(tone.active, 'font-semibold') : tone.item,
              )}
            >
              <item.icon className="size-[18px] shrink-0" aria-hidden />
              <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">{item.label}</span>
              {!!item.badge && (
                <span className="tnum rounded-full bg-accent px-1.5 text-xs leading-5 font-semibold text-accent-ink ring-1 ring-black/5">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className={cn('space-y-1 border-t p-3', tone.rule)}>
        <Link href="/" className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium', tone.item)}>
          <ExternalLink className="size-[18px]" aria-hidden /> {d.dash.viewSite}
        </Link>
        {me && (
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar name={me.name} photo={me.avatar} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] leading-tight font-semibold">{me.name}</p>
              <p className={cn('truncate text-[13px]', tone.muted)}>{me.email}</p>
            </div>
            <button
              type="button"
              aria-label={d.nav.logout}
              title={d.nav.logout}
              onClick={() => {
                // leave the portal first so the sign-in prompt never flashes
                router.push(href('/'));
                setTimeout(logout, 250);
              }}
              className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tone.item)}
            >
              <LogOut className="size-[18px]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function useNoticeText() {
  const { d, locale } = useI18n();
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  return (n: Notice) => {
    const job = jobs.find((j) => j.id === n.subject);
    const subject = job
      ? tx(job.title, locale)
      : n.kind === 'companyPending'
        ? (companies.find((c) => c.id === n.subject)?.name ?? '')
        : n.kind === 'paymentReceived'
          ? n.subject
          : '…';
    return fmt(d.notice[n.kind], { subject, status: n.status ? d.enums.appStatus[n.status] : '' });
  };
}

function Notifications() {
  const { d } = useI18n();
  const me = useMe();
  const notices = useStore((s) => s.notices);
  const markRead = useStore((s) => s.markRead);
  const text = useNoticeText();
  const mine = useMemo(() => notices.filter((n) => n.userId === me?.id).slice(0, 8), [notices, me?.id]);
  const unread = mine.filter((n) => !n.read).length;

  return (
    <Menu
      label={d.dash.notifications}
      panelClassName="w-[min(22rem,calc(100vw-2rem))] p-0"
      className="relative grid size-9 place-items-center rounded-full text-muted hover:bg-brand-soft hover:text-brand-strong"
      button={
        <>
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="tnum absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-ink">
              {unread}
            </span>
          )}
        </>
      }
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="font-semibold">{d.dash.notifications}</p>
        {unread > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              markRead();
            }}
            className="text-sm font-semibold text-brand hover:underline"
          >
            {d.dash.markRead}
          </button>
        )}
      </div>
      {mine.length === 0 ? (
        <p className="px-4 py-8 text-center text-[15px] text-muted">{d.dash.noNotifications}</p>
      ) : (
        <ul className="max-h-96 divide-y divide-line overflow-y-auto">
          {mine.map((n) => (
            <li key={n.id} className="flex gap-3 px-4 py-3">
              <span aria-hidden className={cn('mt-2 size-2 shrink-0 rounded-full', n.read ? 'bg-line-strong' : 'bg-accent')} />
              <div className="min-w-0">
                <p className={cn('text-[15px] leading-snug', !n.read && 'font-medium')}>{text(n)}</p>
                <TimeAgo iso={n.createdAt} className="text-[13px] text-muted" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Menu>
  );
}

function Gate({ role }: { role: Role }) {
  const { d } = useI18n();
  const loginAs = useStore((s) => s.loginAs);
  return (
    <div className="grid min-h-dvh place-items-center bg-bg p-6">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
        <Link href="/" className="inline-block">
          <Logo />
        </Link>
        <h1 className="mt-6 text-2xl">{fmt(d.dash.wrongRole, { role: d.roles[role] })}</h1>
        <p className="mt-2 text-[15px] text-muted">{d.dash.wrongRoleBody}</p>
        <div className="mt-6 grid gap-2">
          <Button onClick={() => loginAs(role)}>{fmt(d.dash.openDemo, { role: d.roles[role] })}</Button>
          <Link href={`/login?next=/${role}`} className={buttonClass({ variant: 'outline' })}>
            {d.nav.login}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const { d } = useI18n();
  const me = useMe();
  const hydrated = useStore((s) => s.hydrated);
  const items = useNav(role);
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  useEffect(() => setDrawer(false), [pathname]);

  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg" aria-busy="true">
        <div className="w-64 space-y-3">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
        </div>
      </div>
    );
  }
  if (!me || me.role !== role) return <Gate role={role} />;

  return (
    <div className="min-h-dvh bg-bg lg:pl-[17rem]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17rem] lg:block">
        <Sidebar role={role} items={items} />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-[color-mix(in_oklab,var(--bg)_88%,transparent)] px-4 backdrop-blur md:px-8">
        <button
          type="button"
          aria-label={d.common.openMenu}
          onClick={() => setDrawer(true)}
          className="grid size-10 place-items-center rounded-lg text-ink hover:bg-brand-soft lg:hidden"
        >
          <MenuIcon className="size-5" />
        </button>
        <p className="min-w-0 truncate text-[15px] font-semibold text-muted">
          {items.find((i) => pathname.endsWith(i.href))?.label ?? d.roles[role]}
        </p>
        <div className="ml-auto flex items-center gap-1.5">
          <LocaleSwitcher tone="light" />
          <ThemeToggle className="hidden text-muted hover:bg-brand-soft hover:text-brand-strong sm:inline-grid" />
          <Notifications />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
        {children}
      </main>

      <Modal open={drawer} onClose={() => setDrawer(false)} title={d.roles[role]} side>
        <div className="-mx-5 -my-5 h-[calc(100dvh-4.6rem)] sm:-mx-6">
          <Sidebar role={role} items={items} />
        </div>
      </Modal>
    </div>
  );
}

/* ----------------------------------------------------------- page pieces */

export function DashHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="display text-3xl md:text-[2.25rem]">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[17px] text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  href,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-[15px] break-words text-muted">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong">
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <p className="wordmark tnum mt-2 text-[2rem]">{value}</p>
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </>
  );
  const className = 'block rounded-2xl border border-line bg-surface p-5';
  return href ? (
    <Link href={href} className={cn(className, 'transition-colors hover:border-brand')}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
