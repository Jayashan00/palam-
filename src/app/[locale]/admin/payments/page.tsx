'use client';

import { Banknote, CalendarDays, Receipt, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CompanyMark, DateText } from '@/components/brand';
import { DashHeader, StatTile } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { ConfirmDialog, toast } from '@/components/overlay';
import { Badge, IconButton, Select, statusTone } from '@/components/ui';
import type { Transaction, TxStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { money, moneyShort } from '@/lib/format';
import { useStore } from '@/lib/store';

const DAY = 86_400_000;

export default function AdminPayments() {
  const { d, locale } = useI18n();
  const t = d.admin.payments;
  const transactions = useStore((s) => s.transactions);
  const companies = useStore((s) => s.companies);
  const plans = useStore((s) => s.plans);
  const refund = useStore((s) => s.refund);
  const [status, setStatus] = useState<TxStatus | ''>('');
  const [target, setTarget] = useState<Transaction | null>(null);

  const rows = useMemo(() => transactions.filter((x) => !status || x.status === status), [transactions, status]);
  const paid = transactions.filter((x) => x.status === 'paid');
  const total = paid.reduce((sum, x) => sum + x.amount, 0);
  const month = paid.filter((x) => Date.now() - new Date(x.createdAt).getTime() < 30 * DAY).reduce((sum, x) => sum + x.amount, 0);
  const refunded = transactions.filter((x) => x.status === 'refunded').reduce((sum, x) => sum + x.amount, 0);
  const companyOf = (x: Transaction) => companies.find((c) => c.id === x.companyId);

  const columns: Column<Transaction>[] = [
    { id: 'invoice', header: d.employer.billing.invoice, sort: (x) => x.invoice, cell: (x) => <span className="tnum font-semibold">{x.invoice}</span> },
    {
      id: 'company',
      header: d.common.company,
      sort: (x) => companyOf(x)?.name ?? '',
      cell: (x) => (
        <span className="flex min-w-44 items-center gap-2.5">
          <CompanyMark company={companyOf(x)} size={30} />
          <span className="truncate font-medium">{companyOf(x)?.name ?? x.companyId}</span>
        </span>
      ),
    },
    {
      id: 'plan',
      header: d.employer.billing.plan,
      cell: (x) => (
        <span className="whitespace-nowrap">
          {tx(plans.find((p) => p.id === x.planId)?.name, locale) || x.planId}
          {x.annual && <Badge className="ml-2">{t.yearly}</Badge>}
        </span>
      ),
    },
    { id: 'method', header: d.employer.billing.method, cell: (x) => d.enums.method[x.method] },
    { id: 'date', header: d.common.date, sort: (x) => x.createdAt, cell: (x) => <DateText iso={x.createdAt} className="tnum whitespace-nowrap" /> },
    { id: 'amount', header: d.common.amount, align: 'right', sort: (x) => x.amount, cell: (x) => <span className="tnum font-semibold whitespace-nowrap">{money(x.amount, locale)}</span> },
    { id: 'status', header: d.common.status, sort: (x) => x.status, cell: (x) => <Badge tone={statusTone[x.status]}>{d.enums.tx[x.status]}</Badge> },
    {
      id: 'actions',
      header: '',
      align: 'right',
      cell: (x) => (
        <IconButton label={d.admin.refund} tone="danger" disabled={x.status !== 'paid'} onClick={() => setTarget(x)}>
          <Undo2 className="size-4" />
        </IconButton>
      ),
    },
  ];

  return (
    <>
      <DashHeader title={d.admin.nav.payments} sub={t.sub} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t.total} value={moneyShort(total, locale)} icon={Banknote} />
        <StatTile label={t.thisMonth} value={moneyShort(month, locale)} icon={CalendarDays} />
        <StatTile label={t.average} value={moneyShort(paid.length ? Math.round(total / paid.length) : 0, locale)} icon={Receipt} />
        <StatTile label={t.refunds} value={moneyShort(refunded, locale)} icon={Undo2} />
      </div>
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(x) => x.id}
        searchText={(x) => `${x.invoice} ${companyOf(x)?.name ?? ''}`}
        initialSort={{ id: 'date', dir: 'desc' }}
        pageSize={10}
        toolbar={
          <Select aria-label={d.common.status} value={status} onChange={(e) => setStatus(e.target.value as TxStatus | '')} className="h-10 w-44 text-sm">
            <option value="">{d.admin.jobs.allStatuses}</option>
            {(['paid', 'refunded', 'failed'] as const).map((s) => (
              <option key={s} value={s}>
                {d.enums.tx[s]}
              </option>
            ))}
          </Select>
        }
      />
      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(t.refundTitle, { invoice: target?.invoice ?? '' })}
        body={t.refundBody}
        confirmLabel={d.admin.refund}
        onConfirm={() => {
          if (target) refund(target.id);
          toast(d.admin.refunded);
        }}
      />
    </>
  );
}
