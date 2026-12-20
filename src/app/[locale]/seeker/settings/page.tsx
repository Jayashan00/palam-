'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { DashHeader } from '@/components/dashboard/shell';
import { useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { LocaleSwitcher } from '@/components/site/chrome';
import { Button, Field, Input, Panel, Switch } from '@/components/ui';
import { useMe, useStore } from '@/lib/store';

export default function SeekerSettings() {
  const { d, href } = useI18n();
  const t = d.seeker.settings;
  const me = useMe()!;
  const saveUser = useStore((s) => s.saveUser);
  const deleteUser = useStore((s) => s.deleteUser);
  const router = useRouter();
  const [email, setEmail] = useState(me.email);
  const [prefs, setPrefs] = useState({ status: true, alerts: true, news: false });
  const [password, setPassword] = useState({ current: '', next: '' });
  const [confirm, setConfirm] = useState(false);

  const savePassword = (e: FormEvent) => {
    e.preventDefault();
    if (password.next.length < 6) return toast(d.auth.passwordShort, 'error');
    setPassword({ current: '', next: '' });
    toast(t.passwordUpdated);
  };

  return (
    <>
      <DashHeader title={d.seeker.nav.settings} />
      <div className="grid max-w-3xl gap-6">
        <Panel title={t.account}>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              saveUser({ id: me.id, email: email.trim() });
              toast(d.common.saved);
            }}
          >
            <Field label={d.common.email} className="min-w-60 flex-1">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Button type="submit">{d.common.save}</Button>
          </form>
        </Panel>

        <Panel title={t.language}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px] text-muted">{t.languageSub}</p>
            <LocaleSwitcher tone="light" />
          </div>
        </Panel>

        <Panel title={t.notify}>
          <div className="space-y-4">
            <Switch checked={prefs.status} onChange={(v) => setPrefs({ ...prefs, status: v })} label={t.notifyStatus} />
            <Switch checked={prefs.alerts} onChange={(v) => setPrefs({ ...prefs, alerts: v })} label={t.notifyAlerts} />
            <Switch checked={prefs.news} onChange={(v) => setPrefs({ ...prefs, news: v })} label={t.notifyNews} />
          </div>
        </Panel>

        <Panel title={t.password}>
          <form onSubmit={savePassword} className="grid gap-5 sm:grid-cols-2">
            <Field label={t.current}>
              <Input type="password" autoComplete="current-password" value={password.current} onChange={(e) => setPassword({ ...password, current: e.target.value })} />
            </Field>
            <Field label={t.newPassword} hint={d.auth.passwordHint}>
              <Input type="password" autoComplete="new-password" value={password.next} onChange={(e) => setPassword({ ...password, next: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" variant="outline">
                {t.updatePassword}
              </Button>
            </div>
          </form>
        </Panel>

        <Panel title={t.danger}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-md text-[15px] text-muted">{t.dangerBody}</p>
            <Button variant="danger" onClick={() => setConfirm(true)}>
              {t.deleteBtn}
            </Button>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t.danger}
        body={t.dangerBody}
        confirmLabel={t.deleteBtn}
        onConfirm={() => {
          router.push(href('/'));
          setTimeout(() => deleteUser(me.id), 250);
        }}
      />
    </>
  );
}
