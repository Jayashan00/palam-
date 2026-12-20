'use client';

import { ArrowUpDown, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { fmt } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { useI18n } from './i18n';
import { EmptyState, Pagination } from './ui';

export interface Column<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. */
  sort?: (row: T) => string | number;
  align?: 'right';
  className?: string;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** Text that the search box matches against. Leave out to hide the search box. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** Extra filter controls shown next to the search box. */
  toolbar?: ReactNode;
  pageSize?: number;
  emptyTitle?: string;
  emptyBody?: string;
  initialSort?: { id: string; dir: 'asc' | 'desc' };
}

/** Search, sort and paginate any list. Used by every management screen. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchText,
  searchPlaceholder,
  toolbar,
  pageSize = 8,
  emptyTitle,
  emptyBody,
  initialSort,
}: Props<T>) {
  const { d } = useI18n();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q && searchText ? rows.filter((r) => searchText(r).toLowerCase().includes(q)) : rows;
    const column = sort && columns.find((c) => c.id === sort.id);
    if (column?.sort) {
      const get = column.sort;
      out = [...out].sort((a, b) => {
        const va = get(a);
        const vb = get(b);
        const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
        return sort!.dir === 'asc' ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, query, sort, columns, searchText]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (id: string) =>
    setSort((s) => (s?.id === id ? (s.dir === 'asc' ? { id, dir: 'desc' } : null) : { id, dir: 'asc' }));

  return (
    <div className="rounded-2xl border border-line bg-surface">
      {(searchText || toolbar) && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3 sm:p-4">
          {searchText && (
            <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-line-strong bg-surface px-3 focus-within:border-brand sm:max-w-xs">
              <Search className="size-4 shrink-0 text-muted" aria-hidden />
              <span className="sr-only">{d.common.search}</span>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder ?? d.common.search}
                className="w-full min-w-0 bg-transparent text-[15px] outline-none"
              />
            </label>
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{toolbar}</div>}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState title={emptyTitle ?? d.common.noResults} body={emptyBody ?? (query ? d.common.noResultsHint : undefined)} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                {columns.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={sort?.id === column.id ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn('px-4 py-3 font-medium whitespace-nowrap', column.align === 'right' && 'text-right', column.className)}
                  >
                    {column.sort ? (
                      <button type="button" onClick={() => toggleSort(column.id)} className="inline-flex items-center gap-1 hover:text-ink">
                        {column.header}
                        {sort?.id === column.id ? (
                          sort.dir === 'asc' ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-50" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((row) => (
                <tr key={rowKey(row)} className="transition-colors hover:bg-surface-2">
                  {columns.map((column) => (
                    <td key={column.id} className={cn('px-4 py-3 align-middle', column.align === 'right' && 'text-right', column.className)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <p className="tnum text-sm text-muted">
            {fmt(d.common.showing, {
              from: (current - 1) * pageSize + 1,
              to: Math.min(current * pageSize, filtered.length),
              total: filtered.length,
            })}
          </p>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
