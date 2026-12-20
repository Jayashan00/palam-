'use client';

import { Check, Download, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DateText } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Badge, Button, Field, IconButton, Input, Segmented, statusTone, Switch } from '@/components/ui';
import type { Plan, Transaction } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { money } from '@/lib/format';
import { planPoints, YEARLY_DISCOUNT } from '@/lib/plans';
import { useMe, useMyCompany, useStore } from '@/lib/store';

function Checkout({ plan, startYearly, onClose }: { plan: Plan; startYearly: boolean; onClose: () => void }) {
  const { d, locale } = useI18n();
  const t = d.employer.billing;
  const me = useMe()!;
  const company = useMyCompany()!;
  const purchase = useStore((s) => s.purchase);
  const monthly = plan.billing === 'month';
  const [yearly, setYearly] = useState(startYearly && monthly);
  const [method, setMethod] = useState<'card' | 'bank'>('card');
  const total = yearly ? Math.round(plan.price * 12 * YEARLY_DISCOUNT) : plan.price;
  const posts = plan.posts * (yearly ? 12 : 1);

  const pay = () => {
    if (purchase(company.id, plan.id, yearly, method)) {
      toast(fmt(t.paid, { n: posts }));
      onClose();
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={t.checkout}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {d.common.cancel}
          </Button>
          <Button onClick={pay}>
            <Lock className="size-4" /> {fmt(t.pay, { amount: money(total, locale) })}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="space-y-5">
          <Segmented
            label={t.method}
            value={method}
            onChange={setMethod}
            options={[
              { value: 'card', label: t.card },
              { value: 'bank', label: t.bank },
            ]}
          />
          {method === 'card' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.cardNumber} className="sm:col-span-2">
                <Input readOnly value="4242 4242 4242 4242" className="tnum bg-surface-2" />
              </Field>
              <Field label={t.expiry}>
                <Input readOnly value="12 / 30" className="tnum bg-surface-2" />
              </Field>
              <Field label={t.cvc}>
                <Input readOnly value="123" className="tnum bg-surface-2" />
              </Field>
              <Field label={t.nameOnCard} className="sm:col-span-2">
                <Input readOnly value={me.name} className="bg-surface-2" />
              </Field>
            </div>
          ) : (
            <p className="rounded-xl border border-line bg-surface-2 p-4 text-[15px] text-muted">{t.bankBody}</p>
          )}
          <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium">{t.demoNote}</p>
        </div>

        <aside className="self-start rounded-2xl border border-line bg-surface-2 p-5">
          <p className="text-sm font-medium text-muted">{t.orderSummary}</p>
          <p className="mt-1 text-xl font-semibold">{tx(plan.name, locale)}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {planPoints(plan, d)
              .slice(0, 4)
              .map((point) => (
                <li key={point} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden /> {point}
                </li>
              ))}
          </ul>
          {monthly && (
            <div className="mt-4 border-t border-line pt-4">
              <Switch checked={yearly} onChange={setYearly} label={t.yearly} />
            </div>
          )}
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-line pt-4">
            <span className="text-[15px] text-muted">{t.total}</span>
            <span className="wordmark tnum text-2xl">{money(total, locale)}</span>
          </div>
          <p className="mt-1 text-right text-sm text-muted">{monthly ? (yearly ? d.common.perYear : d.common.perMonth) : d.common.perPost}</p>
        </aside>
      </div>
    </Modal>
  );
}

export default function EmployerBilling() {
  const { d, locale } = useI18n();
  const t = d.employer.billing;
  const company = useMyCompany();
  const plans = useStore((s) => s.plans);
  const transactions = useStore((s) => s.transactions);
  const [checkout, setCheckout] = useState<{ plan: Plan; yearly: boolean } | null>(null);

  // arriving from the public pricing page: /employer/billing?plan=growth&annual=1
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = useStore.getState().plans.find((p) => p.id === q.get('plan') && p.active);
    if (plan) setCheckout({ plan, yearly: q.get('annual') === '1' });
  }, []);

  const mine = useMemo(() => transactions.filter((x) => x.companyId === company?.id), [transactions, company?.id]);
  const current = plans.find((p) => p.id === company?.planId);

  const columns: Column<Transaction>[] = [
    { id: 'invoice', header: t.invoice, sort: (x) => x.invoice, cell: (x) => <span className="tnum font-semibold">{x.invoice}</span> },
    { id: 'date', header: d.common.date, sort: (x) => x.createdAt, cell: (x) => <DateText iso={x.createdAt} className="tnum whitespace-nowrap" /> },
    { id: 'plan', header: t.plan, cell: (x) => tx(plans.find((p) => p.id === x.planId)?.name, locale) || x.planId },
    { id: 'method', header: t.method, cell: (x) => d.enums.method[x.method] },
    { id: 'amount', header: d.common.amount, align: 'right', sort: (x) => x.amount, cell: (x) => <span className="tnum font-semibold">{money(x.amount, locale)}</span> },
    { id: 'status', header: d.common.status, cell: (x) => <Badge tone={statusTone[x.status]}>{d.enums.tx[x.status]}</Badge> },
    {
      id: 'get',
      header: '',
      align: 'right',
      cell: () => (
        <IconButton label={t.download} onClick={() => toast(t.downloadToast, 'info')}>
          <Download className="size-4" />
        </IconButton>
      ),
    },
  ];

  return (
    <>
      <DashHeader title={d.employer.nav.billing} sub={t.sub} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-deep p-5 text-on-deep">
          <p className="text-[15px] text-on-deep-muted">{t.current}</p>
          <p className="wordmark mt-2 text-[2rem]">{current ? tx(current.name, locale) : t.noPlan}</p>
          {current && (
            <p className="tnum mt-2 text-sm text-on-deep-muted">
              {money(current.price, locale)} {current.billing === 'month' ? d.common.perMonth : d.common.perPost}
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-[15px] text-muted">{t.postsLeft}</p>
          <p className="wordmark tnum mt-2 text-[2rem]">{company?.credits ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-[15px] text-muted">{t.featuredLeft}</p>
          <p className="wordmark tnum mt-2 text-[2rem]">{company?.featuredCredits ?? 0}</p>
        </div>
      </div>

      <h2 className="mt-8 mb-3 text-xl">{t.change}</h2>
      <ul className="grid gap-3 lg:grid-cols-3">
        {plans
          .filter((p) => p.active)
          .map((plan) => (
            <li
              key={plan.id}
              className={cn('flex flex-col rounded-2xl border bg-surface p-5', plan.id === current?.id ? 'border-brand' : 'border-line')}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-lg font-semibold">{tx(plan.name, locale)}</p>
                {plan.id === current?.id ? <Badge tone="brand">{t.current}</Badge> : plan.popular ? <Badge tone="accent">{d.pricing.popular}</Badge> : null}
              </div>
              <p className="tnum mt-2 text-[15px]">
                <span className="wordmark text-2xl">{money(plan.price, locale)}</span>{' '}
                <span className="text-muted">{plan.billing === 'month' ? d.common.perMonth : d.common.perPost}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-[15px]">
                {planPoints(plan, d).map((point) => (
                  <li key={point} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden /> {point}
                  </li>
                ))}
              </ul>
              <Button variant={plan.popular ? 'accent' : 'brand'} full className="mt-5" onClick={() => setCheckout({ plan, yearly: false })}>
                {t.buy} {tx(plan.name, locale)}
              </Button>
            </li>
          ))}
      </ul>

      <h2 className="mt-8 mb-3 text-xl">{t.invoices}</h2>
      <DataTable rows={mine} columns={columns} rowKey={(x) => x.id} emptyTitle={t.noInvoices} initialSort={{ id: 'date', dir: 'desc' }} pageSize={6} />

      {checkout && company && <Checkout plan={checkout.plan} startYearly={checkout.yearly} onClose={() => setCheckout(null)} />}
    </>
  );
}
