'use client';

import { BellRing, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DashHeader } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Badge, Button, EmptyState, Field, IconButton, Input, Select, Switch } from '@/components/ui';
import { districtName } from '@/data/describe';
import { districts } from '@/data/seed';
import type { Frequency, JobAlert } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { emptyFilters, filterJobs, filtersToQuery } from '@/lib/search';
import { useMe, usePublicJobs, useStore } from '@/lib/store';

type Draft = Omit<JobAlert, 'id' | 'userId'> & { id?: string };
const blank: Draft = { keyword: '', categoryId: '', districtId: '', frequency: 'daily', active: true };

export default function SeekerAlerts() {
  const { d, locale } = useI18n();
  const t = d.seeker.alerts;
  const me = useMe()!;
  const alerts = useStore((s) => s.alerts);
  const categories = useStore((s) => s.categories);
  const companies = useStore((s) => s.companies);
  const saveAlert = useStore((s) => s.saveAlert);
  const deleteAlert = useStore((s) => s.deleteAlert);
  const jobs = usePublicJobs();
  const [draft, setDraft] = useState<Draft | null>(null);

  const mine = useMemo(() => alerts.filter((a) => a.userId === me.id), [alerts, me.id]);
  const filtersOf = (a: Draft) => ({ ...emptyFilters, q: a.keyword, category: a.categoryId, district: a.districtId });
  const matches = (a: Draft) => filterJobs(jobs, companies, categories, filtersOf(a)).length;

  return (
    <>
      <DashHeader
        title={d.seeker.nav.alerts}
        sub={t.sub}
        actions={
          <Button onClick={() => setDraft(blank)}>
            <Plus className="size-4" /> {t.create}
          </Button>
        }
      />

      {mine.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface">
          <EmptyState title={t.empty} body={t.emptyBody} action={<Button onClick={() => setDraft(blank)}>{t.create}</Button>} />
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {mine.map((alert) => {
            const n = matches(alert);
            const category = categories.find((c) => c.id === alert.categoryId);
            return (
              <li key={alert.id} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                    <BellRing className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg leading-snug font-semibold">{alert.keyword || tx(category?.name, locale) || t.anything}</p>
                    <p className="mt-1 flex flex-wrap gap-1.5">
                      {alert.keyword && category && <Badge>{tx(category.name, locale)}</Badge>}
                      <Badge>{alert.districtId ? districtName(alert.districtId, locale) : d.jobs.anyDistrict}</Badge>
                      <Badge tone="brand">{d.enums.frequency[alert.frequency]}</Badge>
                    </p>
                  </div>
                  <IconButton label={d.common.edit} onClick={() => setDraft(alert)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton
                    label={d.common.delete}
                    tone="danger"
                    onClick={() => {
                      deleteAlert(alert.id);
                      toast(d.common.deleted);
                    }}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
                  <Link href={`/jobs${filtersToQuery(filtersOf(alert))}`} className="tnum text-[15px] font-semibold text-brand hover:underline">
                    {fmt(t.matches, { n })}
                  </Link>
                  <div className="w-36">
                    <Switch
                      checked={alert.active}
                      onChange={(active) => saveAlert({ ...alert, active })}
                      label={alert.active ? t.active : t.paused}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? t.edit : t.create}
        footer={
          <>
            <Button variant="outline" onClick={() => setDraft(null)}>
              {d.common.cancel}
            </Button>
            <Button
              onClick={() => {
                if (!draft) return;
                saveAlert({ ...draft, keyword: draft.keyword.trim() });
                setDraft(null);
                toast(t.saved);
              }}
            >
              {d.common.save}
            </Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.keyword} className="sm:col-span-2">
              <Input value={draft.keyword} placeholder={t.keywordPh} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
            </Field>
            <Field label={d.jobs.category}>
              <Select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
                <option value="">{d.jobs.anyCategory}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tx(c.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={d.jobs.district}>
              <Select value={draft.districtId} onChange={(e) => setDraft({ ...draft, districtId: e.target.value })}>
                <option value="">{d.jobs.anyDistrict}</option>
                {districts.map((x) => (
                  <option key={x.id} value={x.id}>
                    {tx(x.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.frequency} className="sm:col-span-2">
              <Select value={draft.frequency} onChange={(e) => setDraft({ ...draft, frequency: e.target.value as Frequency })}>
                {(['instant', 'daily', 'weekly'] as const).map((f) => (
                  <option key={f} value={f}>
                    {d.enums.frequency[f]}
                  </option>
                ))}
              </Select>
            </Field>
            <p className="tnum text-[15px] text-muted sm:col-span-2">{fmt(t.matches, { n: matches(draft) })}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
