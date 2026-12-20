'use client';

import { Briefcase, Building2, ChevronRight, ShieldCheck, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { districts } from '@/data/seed';
import type { Role } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { useStore } from '@/lib/store';
import { Link, useI18n } from '../i18n';
import { toast } from '../overlay';
import { Button, Checkbox, Field, Input, Select } from '../ui';
import { dashboardPath } from './chrome';

const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Where to go after signing in: ?next=/path if it is a safe internal path, else the role's dashboard. */
function useAfterLogin() {
  const router = useRouter();
  const { href } = useI18n();
  return (role: Role) => {
    const next = new URLSearchParams(window.location.search).get('next');
    router.push(href(next && next.startsWith('/') && !next.startsWith('//') ? next : dashboardPath[role]));
  };
}

function DemoAccess() {
  const { d } = useI18n();
  const loginAs = useStore((s) => s.loginAs);
  const go = useAfterLogin();
  const items: { role: Role; label: string; icon: typeof UserRound }[] = [
    { role: 'seeker', label: d.auth.demoSeeker, icon: UserRound },
    { role: 'employer', label: d.auth.demoEmployer, icon: Building2 },
    { role: 'admin', label: d.auth.demoAdmin, icon: ShieldCheck },
  ];
  return (
    <section className="mt-8 rounded-2xl border border-dashed border-line-strong p-4">
      <h2 className="text-[15px] font-semibold">{d.auth.demoTitle}</h2>
      <p className="mt-0.5 text-sm text-muted">{d.auth.demoSub}</p>
      <div className="mt-3 grid gap-2">
        {items.map(({ role, label, icon: Icon }) => (
          <button
            key={role}
            type="button"
            onClick={() => {
              const user = loginAs(role);
              toast(fmt(d.auth.welcome, { name: user.name.split(' ')[0] }));
              go(role);
            }}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-left text-[15px] font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            <Icon className="size-[18px] text-brand" aria-hidden />
            <span className="flex-1">{label}</span>
            <ChevronRight className="size-4 text-muted" aria-hidden />
          </button>
        ))}
      </div>
    </section>
  );
}

export function LoginView() {
  const { d } = useI18n();
  const login = useStore((s) => s.login);
  const go = useAfterLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError('');
    if (!emailOk(email) || password.length < 6) return;
    const result = login(email);
    if (result === 'notFound') setError(d.auth.notFound);
    else if (result === 'suspended') setError(d.auth.suspended);
    else {
      toast(fmt(d.auth.welcome, { name: result.name.split(' ')[0] }));
      go(result.role);
    }
  };

  return (
    <>
      <h1 className="display text-4xl">{d.auth.loginTitle}</h1>
      <p className="mt-2.5 text-lg text-muted">{d.auth.loginSub}</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field label={d.auth.email} error={(touched && !emailOk(email) && d.common.invalidEmail) || error}>
          <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
        </Field>
        <Field label={d.auth.password} error={touched && password.length < 6 && d.auth.passwordShort}>
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <div className="flex items-center justify-between gap-4">
          <Checkbox checked={remember} onChange={setRemember}>
            {d.auth.remember}
          </Checkbox>
          <button type="button" onClick={() => toast(d.auth.forgotToast, 'info')} className="text-[15px] font-semibold text-brand hover:underline">
            {d.auth.forgot}
          </button>
        </div>
        <Button type="submit" size="lg" full>
          {d.auth.loginBtn}
        </Button>
      </form>
      <p className="mt-5 text-[15px] text-muted">
        {d.auth.noAccount}{' '}
        <Link href="/register" className="font-semibold text-brand hover:underline">
          {d.nav.register}
        </Link>
      </p>
      <DemoAccess />
    </>
  );
}

export function RegisterView() {
  const { d, locale } = useI18n();
  const register = useStore((s) => s.register);
  const categories = useStore((s) => s.categories);
  const allow = useStore((s) => s.settings.allowRegistration);
  const go = useAfterLogin();
  const [role, setRole] = useState<'seeker' | 'employer'>('seeker');
  const [form, setForm] = useState({ name: '', email: '', password: '', districtId: 'colombo', companyName: '', categoryId: 'it' });
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('role') === 'employer') setRole('employer');
  }, []);

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const valid =
    form.name.trim().length > 1 &&
    emailOk(form.email) &&
    form.password.length >= 6 &&
    (role === 'seeker' || form.companyName.trim().length > 1);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError('');
    if (!allow) return setError(d.auth.closedReg);
    if (!valid) return;
    const result = register({ role, ...form });
    if (result === 'duplicate') return setError(d.auth.duplicate);
    toast(fmt(d.auth.welcome, { name: result.name.split(' ')[0] }));
    go(result.role);
  };

  const options = [
    { value: 'seeker' as const, title: d.auth.seekerOpt, sub: d.auth.seekerOptSub, icon: Briefcase },
    { value: 'employer' as const, title: d.auth.employerOpt, sub: d.auth.employerOptSub, icon: Building2 },
  ];

  return (
    <>
      <h1 className="display text-4xl">{d.auth.registerTitle}</h1>
      <p className="mt-2.5 text-lg text-muted">{d.auth.registerSub}</p>
      <form onSubmit={submit} noValidate className="mt-7 space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{d.auth.iAm}</legend>
          <div className="grid grid-cols-2 gap-3">
            {options.map(({ value, title, sub, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={role === value}
                onClick={() => setRole(value)}
                className={cn(
                  'rounded-2xl border p-4 text-left transition-colors',
                  role === value ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface hover:border-brand',
                )}
              >
                <Icon className={cn('size-5', role === value ? 'text-brand-strong' : 'text-muted')} aria-hidden />
                <span className="mt-2 block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{sub}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <Field label={d.auth.fullName} error={touched && form.name.trim().length < 2 && d.common.required}>
          <Input autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        {role === 'employer' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={d.auth.companyName} error={touched && form.companyName.trim().length < 2 && d.common.required}>
              <Input autoComplete="organization" value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} />
            </Field>
            <Field label={d.auth.companyField}>
              <Select value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tx(c.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={d.auth.email} error={(touched && !emailOk(form.email) && d.common.invalidEmail) || error}>
            <Input type="email" autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label={d.auth.district}>
            <Select value={form.districtId} onChange={(e) => set({ districtId: e.target.value })}>
              {districts.map((x) => (
                <option key={x.id} value={x.id}>
                  {tx(x.name, locale)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={d.auth.password} hint={d.auth.passwordHint} error={touched && form.password.length < 6 && d.auth.passwordShort}>
          <Input type="password" autoComplete="new-password" value={form.password} onChange={(e) => set({ password: e.target.value })} />
        </Field>
        <Button type="submit" size="lg" full>
          {d.auth.createBtn}
        </Button>
        <p className="text-sm text-muted">{d.auth.agree}</p>
      </form>
      <p className="mt-5 text-[15px] text-muted">
        {d.auth.haveAccount}{' '}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          {d.nav.login}
        </Link>
      </p>
    </>
  );
}
