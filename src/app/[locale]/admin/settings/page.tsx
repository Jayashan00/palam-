'use client';

import { Lock } from 'lucide-react';
import { useState } from 'react';
import { DashHeader } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { Button, buttonClass, Field, Input, Panel, Switch, Textarea } from '@/components/ui';
import { money } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function AdminSettings() {
  const { d, locale } = useI18n();
  const t = d.admin.settings;
  const settings = useStore((s) => s.settings);
  const saveSettings = useStore((s) => s.saveSettings);
  const resetDemo = useStore((s) => s.resetDemo);
  const loginAs = useStore((s) => s.loginAs);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [email, setEmail] = useState(settings.supportEmail);
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <DashHeader title={d.admin.nav.settings} sub={t.sub} />
      <div className="grid max-w-3xl gap-6">
        <Panel title={t.announcement}>
          <p className="mb-4 text-[15px] text-muted">{t.announcementSub}</p>
          <Switch checked={settings.announcementOn} onChange={(v) => saveSettings({ announcementOn: v })} label={t.show} />
          <div className="mt-5 grid gap-4">
            <Field label={t.textEn}>
              <Textarea className="min-h-20" value={announcement.en} onChange={(e) => setAnnouncement({ ...announcement, en: e.target.value })} />
            </Field>
            <Field label={t.textSi}>
              <Textarea lang="si" className="min-h-20" value={announcement.si} onChange={(e) => setAnnouncement({ ...announcement, si: e.target.value })} />
            </Field>
            <Field label={t.textTa}>
              <Textarea lang="ta" className="min-h-20" value={announcement.ta} onChange={(e) => setAnnouncement({ ...announcement, ta: e.target.value })} />
            </Field>
          </div>
          <Button
            className="mt-5"
            onClick={() => {
              saveSettings({ announcement });
              toast(d.common.saved);
            }}
          >
            {d.common.save}
          </Button>
        </Panel>

        <Panel title={t.moderation}>
          <div className="space-y-5">
            <Switch
              checked={settings.requireJobApproval}
              onChange={(v) => saveSettings({ requireJobApproval: v })}
              label={t.requireApproval}
              description={t.requireApprovalSub}
            />
            <Switch
              checked={settings.allowRegistration}
              onChange={(v) => saveSettings({ allowRegistration: v })}
              label={t.registration}
              description={t.registrationSub}
            />
          </div>
        </Panel>

        <Panel title={t.fees}>
          <div className="flex items-center gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
              <Lock className="size-[18px]" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="font-medium">{t.seekerFee}</p>
              <p className="text-sm text-muted">{t.seekerFeeSub}</p>
            </div>
            <p className="wordmark tnum text-xl">{money(0, locale)}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <div>
              <p className="font-medium">{t.employerFee}</p>
              <p className="text-sm text-muted">{t.employerFeeSub}</p>
            </div>
            <Link href="/admin/plans" className={buttonClass({ variant: 'outline', size: 'sm' })}>
              {t.managePlans}
            </Link>
          </div>
        </Panel>

        <Panel title={t.support}>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              saveSettings({ supportEmail: email.trim() });
              toast(d.common.saved);
            }}
          >
            <Field label={d.common.email} className="min-w-60 flex-1">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Button type="submit">{d.common.save}</Button>
          </form>
        </Panel>

        <Panel title={t.demo}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-md text-[15px] text-muted">{t.demoSub}</p>
            <Button variant="danger" onClick={() => setConfirm(true)}>
              {t.resetBtn}
            </Button>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t.resetBtn}
        body={t.demoSub}
        confirmLabel={d.common.reset}
        onConfirm={() => {
          resetDemo();
          loginAs('admin');
          toast(t.resetDone);
        }}
      />
    </>
  );
}
