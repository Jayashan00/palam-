'use client';

import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActivityList } from '@/components/dashboard/admin-bits';
import { DashHeader } from '@/components/dashboard/shell';
import { useI18n } from '@/components/i18n';
import { EmptyState, Pagination } from '@/components/ui';
import { fmt } from '@/i18n/config';
import { useStore } from '@/lib/store';

const PAGE = 12;

export default function AdminActivity() {
  const { d } = useI18n();
  const activity = useStore((s) => s.activity);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return activity;
    return activity.filter((a) => fmt(d.activity[a.kind], { actor: a.actor, target: a.target }).toLowerCase().includes(needle));
  }, [activity, q, d]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pageCount);

  return (
    <>
      <DashHeader title={d.admin.nav.activity} sub={d.admin.activity.sub} />
      <div className="rounded-2xl border border-line bg-surface">
        <div className="border-b border-line p-3 sm:p-4">
          <label className="flex h-10 items-center gap-2 rounded-[10px] border border-line-strong px-3 focus-within:border-brand sm:max-w-xs">
            <Search className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="sr-only">{d.common.search}</span>
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={d.common.search}
              className="w-full min-w-0 bg-transparent text-[15px] outline-none"
            />
          </label>
        </div>
        {rows.length === 0 ? (
          <EmptyState title={q ? d.common.noResults : d.admin.activity.empty} />
        ) : (
          <ActivityList items={rows.slice((current - 1) * PAGE, current * PAGE)} />
        )}
        <div className="flex justify-end border-t border-line px-4 py-3">
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </div>
    </>
  );
}
