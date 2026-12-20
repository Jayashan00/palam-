'use client';

import { LayoutDashboard, LogOut, Menu as MenuIcon, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DEMO_ACCOUNTS } from '@/data/seed';
import type { Role } from '@/data/types';
import { locales, localeMeta, tx, type Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { site } from '@/lib/config';
import { useMe, useStore } from '@/lib/store';
import { Avatar, Logo } from '../brand';
import { Link, useI18n } from '../i18n';
import { Menu, menuItemClass, toast } from '../overlay';
import { buttonClass } from '../ui';

export const dashboardPath: Record<Role, string> = { seeker: '/seeker', employer: '/employer', admin: '/admin' };

/* ---------------------------------------------------------- language switch */

export function LocaleSwitcher({ tone = 'deep', className }: { tone?: 'deep' | 'light'; className?: string }) {
  const { locale, d } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const rest = pathname.replace(/^\/(en|si|ta)(?=\/|$)/, '');

  const go = (next: Locale) => {
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
    router.push(`/${next}${rest}${window.location.search}`);
  };

  return (
    <div
      role="group"
      aria-label={d.common.language}
      className={cn(
        'inline-flex rounded-full p-0.5',
        tone === 'deep' ? 'bg-white/10' : 'border border-line bg-surface-2',
        className,
      )}
    >
      {locales.map((l) => (
        <a
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? 'true' : undefined}
          onClick={(e) => {
            e.preventDefault();
            go(l);
          }}
          className={cn(
            'inline-flex min-h-8 items-center rounded-full px-2.5 text-[13px] leading-none font-semibold transition-colors',
            l === locale
              ? tone === 'deep'
                ? 'bg-on-deep text-deep'
                : 'bg-deep text-on-deep'
              : tone === 'deep'
                ? 'text-on-deep-muted hover:text-on-deep'
                : 'text-muted hover:text-ink',
          )}
        >
          {localeMeta[l].short}
        </a>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ theme switch */

export function ThemeToggle({ className }: { className?: string }) {
  const { d } = useI18n();
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), []);
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('paalam-theme', next);
    } catch {}
    setDark(!dark);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? d.common.lightMode : d.common.darkMode}
      title={dark ? d.common.lightMode : d.common.darkMode}
      className={cn('inline-grid size-9 place-items-center rounded-full transition-colors', className)}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

/* -------------------------------------------------------------- user menu */

export function UserMenu({ tone = 'deep' }: { tone?: 'deep' | 'light' }) {
  const { d, href } = useI18n();
  const me = useMe();
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  if (!me) return null;
  return (
    <Menu
      label={me.name}
      className={cn(
        'flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-semibold transition-colors',
        tone === 'deep' ? 'bg-white/10 text-on-deep hover:bg-white/15' : 'border border-line bg-surface text-ink hover:border-brand',
      )}
      button={
        <>
          <Avatar name={me.name} photo={me.avatar} size={30} />
          <span className="hidden max-w-28 truncate sm:block">{me.name.split(' ')[0]}</span>
        </>
      }
    >
      <div className="border-b border-line px-3 pt-1.5 pb-3">
        <p className="truncate text-[15px] font-semibold">{me.name}</p>
        <p className="truncate text-sm text-muted">{d.roles[me.role]}</p>
      </div>
      <div className="pt-1.5">
        <Link href={dashboardPath[me.role]} className={menuItemClass} role="menuitem">
          <LayoutDashboard className="size-4" /> {d.nav.dashboard}
        </Link>
        <button
          type="button"
          role="menuitem"
          className={menuItemClass}
          onClick={() => {
            logout();
            router.push(href('/'));
          }}
        >
          <LogOut className="size-4" /> {d.nav.logout}
        </button>
      </div>
    </Menu>
  );
}

/* ---------------------------------------------------------------- navbar */

export function Navbar() {
  const { d, href, locale } = useI18n();
  // Sinhala and Tamil labels are longer, so the inline menu appears one breakpoint later
  const inline = locale === 'en' ? 'lg:flex' : 'xl:flex';
  const burger = locale === 'en' ? 'lg:hidden' : 'xl:hidden';
  const pathname = usePathname();
  const me = useMe();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: '/jobs', label: d.nav.jobs },
    { href: '/companies', label: d.nav.companies },
    { href: '/pricing', label: d.nav.pricing },
    { href: '/about', label: d.nav.about },
  ];
  const isActive = (path: string) => pathname.startsWith(href(path));
  const postHref = me?.role === 'employer' ? '/employer/jobs/new' : '/pricing';

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-deep text-on-deep">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">
        {d.common.skipToContent}
      </a>
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" aria-label={site.name} className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className={cn('ml-2 hidden min-w-0 items-center gap-0.5 overflow-hidden', inline)}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={cn(
                'rounded-lg px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors',
                isActive(l.href) ? 'bg-white/10 text-on-deep' : 'text-on-deep-muted hover:text-on-deep',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <LocaleSwitcher className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden text-on-deep-muted hover:bg-white/10 hover:text-on-deep sm:inline-grid" />
          {me ? (
            <UserMenu />
          ) : (
            <Link href="/login" className={buttonClass({ variant: 'onDeep', size: 'sm' }, 'hidden whitespace-nowrap sm:inline-flex')}>
              {d.nav.login}
            </Link>
          )}
          <Link href={postHref} className={buttonClass({ variant: 'accent', size: 'sm' }, 'hidden whitespace-nowrap md:inline-flex')}>
            {d.nav.postJob}
          </Link>
          <button
            type="button"
            aria-label={d.common.openMenu}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={cn('inline-grid size-10 place-items-center rounded-lg hover:bg-white/10', burger)}
          >
            {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className={cn('animate-fade border-t border-white/10 bg-deep', burger)}>
          <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-3 text-lg font-medium hover:bg-white/10">
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              <LocaleSwitcher />
              <ThemeToggle className="text-on-deep-muted hover:bg-white/10" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {me ? (
                <Link href={dashboardPath[me.role]} className={buttonClass({ variant: 'onDeep' })}>
                  {d.nav.dashboard}
                </Link>
              ) : (
                <Link href="/login" className={buttonClass({ variant: 'onDeep' })}>
                  {d.nav.login}
                </Link>
              )}
              <Link href={postHref} className={buttonClass({ variant: 'accent' })}>
                {d.nav.postJob}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------- announcement bar */

export function AnnouncementBar() {
  const { locale } = useI18n();
  const settings = useStore((s) => s.settings);
  if (!settings.announcementOn) return null;
  const text = tx(settings.announcement, locale);
  if (!text) return null;
  return (
    <div className="bg-accent text-accent-ink">
      <p className="container-page py-2 text-center text-sm leading-snug font-semibold">{text}</p>
    </div>
  );
}

/* ----------------------------------------------------------------- footer */

export function Footer() {
  const { d } = useI18n();
  const columns = [
    {
      title: d.footer.seekers,
      links: [
        { href: '/jobs', label: d.nav.jobs },
        { href: '/companies', label: d.nav.companies },
        { href: '/register', label: d.footer.createProfile },
        { href: '/seeker/alerts', label: d.footer.jobAlerts },
      ],
    },
    {
      title: d.footer.employers,
      links: [
        { href: '/pricing', label: d.nav.pricing },
        { href: '/employer/jobs/new', label: d.nav.postJob },
        { href: '/login', label: d.nav.login },
      ],
    },
    {
      title: d.footer.company,
      links: [
        { href: '/about', label: d.nav.about },
        { href: '/contact', label: d.nav.contact },
        { href: '/faq', label: d.nav.faq },
        { href: '/terms', label: d.footer.terms },
        { href: '/privacy', label: d.footer.privacy },
      ],
    },
  ];
  return (
    <footer className="bg-deep text-on-deep">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo trilingual />
          <p className="mt-5 max-w-xs text-[15px] text-on-deep-muted">{d.footer.blurb}</p>
          <LocaleSwitcher className="mt-6" />
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-[15px] font-semibold text-on-deep">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-[15px] text-on-deep-muted hover:text-on-deep">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-on-deep-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. {d.footer.rights}
          </p>
          {site.demo && (
            <p className="max-w-xl md:text-right">
              {d.footer.demo} {d.footer.photos}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------- demo dock */

export function DemoDock() {
  const { d, href } = useI18n();
  const loginAs = useStore((s) => s.loginAs);
  const resetDemo = useStore((s) => s.resetDemo);
  const me = useMe();
  const router = useRouter();
  const roles: Role[] = ['seeker', 'employer', 'admin'];

  return (
    <div className="fixed right-4 bottom-4 z-40 print:hidden">
      <Menu
        label={d.demo.title}
        align="end"
        panelClassName="bottom-full mb-2 mt-0 w-72"
        className="flex items-center gap-2 rounded-full border border-white/15 bg-deep py-2 pr-4 pl-3 text-sm font-semibold text-on-deep shadow-pop hover:bg-deep-2"
        button={
          <>
            <span className="relative grid size-2.5 place-items-center">
              <span className="absolute size-2.5 animate-ping rounded-full bg-accent opacity-60" />
              <span className="size-2 rounded-full bg-accent" />
            </span>
            {d.demo.label}
          </>
        }
      >
        <div className="px-3 pt-2 pb-3">
          <p className="text-[15px] font-semibold">{d.demo.title}</p>
          <p className="mt-0.5 text-sm text-muted">{d.demo.body}</p>
        </div>
        {roles.map((role) => (
          <button
            key={role}
            type="button"
            role="menuitem"
            className={cn(menuItemClass, 'justify-between')}
            onClick={() => {
              loginAs(role);
              router.push(href(dashboardPath[role]));
            }}
          >
            {d.roles[role]}
            {me?.id === DEMO_ACCOUNTS[role] && <span className="size-2 rounded-full bg-success" aria-label="active" />}
          </button>
        ))}
        <div className="mt-1.5 border-t border-line pt-1.5">
          <button
            type="button"
            role="menuitem"
            className={cn(menuItemClass, 'text-muted')}
            onClick={() => {
              resetDemo();
              toast(d.demo.resetDone);
            }}
          >
            <RotateCcw className="size-4" /> {d.demo.reset}
          </button>
        </div>
      </Menu>
    </div>
  );
}
