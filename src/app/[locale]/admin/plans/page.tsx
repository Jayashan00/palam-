'use client';

import { Check, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DashHeader } from '@/components/dashboard/shell';
import { useI18n } from '@/components/i18n';
import { ConfirmDialog, Modal, toast } from '@/components/overlay';
import { Badge, Button, Field, IconButton, Input, Select, Switch } from '@/components/ui';
import type { Plan } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { money, slugify, uid } from '@/lib/format';
import { planPoints } from '@/lib/plans';
import { useStore } from '@/lib/store';

const blank: Plan = {
  id: '',
  name: { en: '', si: '', ta: '' },
  blurb: { en: '', si: '', ta: '' },
  price: 9900,
  billing: 'month',
  posts: 3,
  featured: 0,
  seats: 2,
  days: 30,
  tracking: true,
  analytics: false,
  prioritySupport: false,
  popular: false,
  active: true,
};

export default function AdminPlans() {
  const { d, locale } = useI18n();
  const t = d.admin.plans;
  const plans = useStore((s) => s.plans);
  const companies = useStore((s) => s.companies);
  const savePlan = useStore((s) => s.savePlan);
  const deletePlan = useStore((s) => s.deletePlan);
  const [draft, setDraft] = useState<Plan | null>(null);
  const [target, setTarget] = useState<Plan | null>(null);

  const number = (key: 'price' | 'posts' | 'featured' | 'seats' | 'days', label: string, step = 1) =>
    draft && (
      <Field label={label}>
        <Input type="number" min={0} step={step} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: Math.max(0, Number(e.target.value)) })} />
      </Field>
    );

  const submit = () => {
    if (!draft || !draft.name.en.trim()) return;
    const isNew = !draft.id;
    const name = { en: draft.name.en.trim(), si: draft.name.si.trim() || draft.name.en.trim(), ta: draft.name.ta.trim() || draft.name.en.trim() };
    const blurb = { en: draft.blurb.en.trim(), si: draft.blurb.si.trim() || draft.blurb.en.trim(), ta: draft.blurb.ta.trim() || draft.blurb.en.trim() };
    savePlan({ ...draft, name, blurb, id: draft.id || `${slugify(name.en)}-${uid('p').slice(-4)}` }, isNew);
    setDraft(null);
    toast(d.common.saved);
  };

  return (
    <>
      <DashHeader
        title={d.admin.nav.plans}
        sub={t.sub}
        actions={
          <Button onClick={() => setDraft(blank)}>
            <Plus className="size-4" /> {t.add}
          </Button>
        }
      />

      <div className="mb-4 flex items-center gap-4 rounded-2xl bg-accent-soft px-5 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
          <Lock className="size-[18px]" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-semibold">{t.seekerRow}</p>
          <p className="text-[15px] text-muted">{t.seekerLocked}</p>
        </div>
        <p className="wordmark tnum text-2xl">{money(0, locale)}</p>
      </div>

      <ul className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => {
          const subscribers = companies.filter((c) => c.planId === plan.id).length;
          return (
            <li key={plan.id} className={cn('flex flex-col rounded-2xl border bg-surface p-5', plan.active ? 'border-line' : 'border-dashed border-line-strong opacity-75')}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">{tx(plan.name, locale)}</p>
                  <p className="text-sm text-muted">{tx(plan.blurb, locale)}</p>
                </div>
                <div className="flex shrink-0">
                  <IconButton label={d.common.edit} onClick={() => setDraft(plan)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton label={d.common.delete} tone="danger" onClick={() => setTarget(plan)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </div>
              <p className="tnum mt-4">
                <span className="wordmark text-[1.75rem]">{money(plan.price, locale)}</span>{' '}
                <span className="text-sm text-muted">{plan.billing === 'month' ? d.common.perMonth : d.common.perPost}</span>
              </p>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {plan.popular && <Badge tone="accent">{d.pricing.popular}</Badge>}
                {!plan.active && <Badge>{t.hidden}</Badge>}
                <Badge tone="brand">
                  {t.subscribers}: {subscribers}
                </Badge>
              </p>
              <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[15px]">
                {planPoints(plan, d).map((point) => (
                  <li key={point} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden /> {point}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? t.edit : t.add}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setDraft(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={submit}>{draft?.id ? d.common.save : d.common.create}</Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label={t.nameEn}>
              <Input value={draft.name.en} onChange={(e) => setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })} />
            </Field>
            <Field label={t.nameSi}>
              <Input lang="si" value={draft.name.si} onChange={(e) => setDraft({ ...draft, name: { ...draft.name, si: e.target.value } })} />
            </Field>
            <Field label={t.nameTa}>
              <Input lang="ta" value={draft.name.ta} onChange={(e) => setDraft({ ...draft, name: { ...draft.name, ta: e.target.value } })} />
            </Field>
            <Field label={t.blurbEn} className="sm:col-span-3">
              <Input value={draft.blurb.en} onChange={(e) => setDraft({ ...draft, blurb: { ...draft.blurb, en: e.target.value } })} />
            </Field>
            {number('price', t.price, 100)}
            <Field label={t.billing}>
              <Select value={draft.billing} onChange={(e) => setDraft({ ...draft, billing: e.target.value as Plan['billing'] })}>
                <option value="post">{t.billingPost}</option>
                <option value="month">{t.billingMonth}</option>
              </Select>
            </Field>
            {number('posts', t.posts)}
            {number('featured', t.featured)}
            {number('seats', t.seats)}
            {number('days', t.days)}
            <div className="space-y-4 rounded-xl border border-line bg-surface-2 p-4 sm:col-span-3">
              <Switch checked={draft.tracking} onChange={(v) => setDraft({ ...draft, tracking: v })} label={d.pricing.tracking} />
              <Switch checked={draft.analytics} onChange={(v) => setDraft({ ...draft, analytics: v })} label={d.pricing.analytics} />
              <Switch checked={draft.prioritySupport} onChange={(v) => setDraft({ ...draft, prioritySupport: v })} label={d.pricing.support} />
              <Switch checked={draft.popular} onChange={(v) => setDraft({ ...draft, popular: v })} label={t.popular} />
              <Switch checked={draft.active} onChange={(v) => setDraft({ ...draft, active: v })} label={t.visible} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target ? tx(target.name, locale) : '' })}
        onConfirm={() => {
          if (target) deletePlan(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
