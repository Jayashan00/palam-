'use client';

import type { Activity } from '@/data/types';
import { fmt } from '@/i18n/config';
import { TimeAgo } from '../brand';
import { useI18n } from '../i18n';

/** Months ending with the current one, oldest first. */
export function lastMonths(count: number): { key: string; iso: string }[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1));
    return { key: date.toISOString().slice(0, 7), iso: date.toISOString() };
  });
}

export function ActivityList({ items }: { items: Activity[] }) {
  const { d } = useI18n();
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 px-5 py-3">
          <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-brand" />
          <div className="min-w-0">
            <p className="text-[15px] leading-snug">{fmt(d.activity[item.kind], { actor: item.actor, target: item.target })}</p>
            <TimeAgo iso={item.createdAt} className="text-[13px] text-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}
